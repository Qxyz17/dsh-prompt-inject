/**
 * 注入分三类：custom 条目按 section / context / reminder 投递；
 * time-context / model-change / runtime-context 是内置项，只能开关。
 * entries 整节点 volatile，保存后 loader 就地提交并发 volatile-update，
 * 这里据此重建注册，不重载插件。触发计数只在进程内存，重启清零。
 */
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import z from '@deepseek-ai/schemastery'

export const name = 'prompt-inject'
export const inject = ['systemPrompt', 'agents']

const MODES = ['section', 'context', 'reminder']
const TRIGGERS = ['every-step', 'first-step-of-turn', 'once-per-session', 'interval', 'every-n-steps', 'after-tool']
const KINDS = ['custom', 'time-context', 'model-change', 'runtime-context']
const BUILTIN_KINDS = ['time-context', 'model-change', 'runtime-context']

const BUILTIN_IDS = {
  'time-context': 'builtin:time-context',
  'model-change': 'builtin:model-change',
  'runtime-context': 'builtin:runtime-context',
}

const REMINDER_KIND = 'prompt-inject'

function makeEntry(id, kind, overrides = {}) {
  return {
    id,
    kind,
    enabled: true,
    title: '',
    content: '',
    mode: 'section',
    trigger: 'every-step',
    intervalMinutes: 10,
    everyNSteps: 5,
    modelFilter: '',
    keywordFilter: '',
    ...overrides,
  }
}

function defaultEntries() {
  return [
    makeEntry(BUILTIN_IDS['time-context'], 'time-context'),
    makeEntry(BUILTIN_IDS['model-change'], 'model-change'),
    makeEntry(BUILTIN_IDS['runtime-context'], 'runtime-context'),
  ]
}

// entries 整节点 volatile 才能让 settings 的路径写入通过；内层字段再套 volatile 会被 schemastery 拒绝。
export const Config = z.object({
  entries: z.array(z.object({
    id: z.string().required(),
    kind: z.union(KINDS.map(kind => z.const(kind))).default('custom'),
    enabled: z.boolean().default(true),
    title: z.string().default(''),
    content: z.string().default(''),
    mode: z.union(MODES.map(mode => z.const(mode))).default('section'),
    trigger: z.union(TRIGGERS.map(trigger => z.const(trigger))).default('every-step'),
    intervalMinutes: z.natural().default(10),
    everyNSteps: z.natural().default(5),
    modelFilter: z.string().default(''),
    keywordFilter: z.string().default(''),
  })).default(defaultEntries()).volatile(),
})

function readField(field) {
  return field !== null && typeof field === 'object' && typeof field.get === 'function' ? field.get() : field
}

function readEntries(config) {
  const value = readField(config.entries)
  return Array.isArray(value) ? value : []
}

function pad2(value) {
  return String(value).padStart(2, '0')
}

function splitList(text) {
  return String(text ?? '').split(/[\n,]/).map(item => item.trim()).filter(Boolean)
}

// * 匹配任意长度字符。
function wildcardMatch(pattern, value) {
  const source = pattern.split('*').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')
  return new RegExp(`^${source}$`, 'i').test(value)
}

function matchesModel(filter, selection, agent) {
  const patterns = splitList(filter)
  if (patterns.length === 0) return true
  const provider = selection?.provider ?? agent?.options?.provider ?? ''
  const model = selection?.model ?? agent?.options?.model ?? ''
  const candidates = []
  if (model) candidates.push(String(model))
  if (provider && model) candidates.push(`${String(provider)}/${String(model)}`)
  if (provider && !model) candidates.push(String(provider))
  if (candidates.length === 0) return false
  return patterns.some(pattern => pattern === '*'
    || candidates.some(candidate => wildcardMatch(pattern, candidate)))
}

function textOfMessages(messages) {
  const parts = []
  for (const message of messages ?? []) {
    for (const block of message?.content ?? []) {
      if (block?.type === 'text' && typeof block.text === 'string') parts.push(block.text)
    }
  }
  return parts.join('\n').trim()
}

function matchesKeyword(filter, text) {
  const keywords = splitList(filter).map(keyword => keyword.toLowerCase())
  if (keywords.length === 0) return true
  const haystack = String(text ?? '').toLowerCase()
  return keywords.some(keyword => haystack.includes(keyword))
}

// 未识别的占位符原样保留。
function renderTemplate(template, variables) {
  return template.replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (match, key) => (
    Object.hasOwn(variables, key) && variables[key] !== undefined ? String(variables[key]) : match
  ))
}

function buildVariables({ agent, session, selection, turn = '', step = '' }) {
  const options = agent?.options ?? {}
  const provider = selection?.provider ?? options.provider ?? ''
  const model = selection?.model ?? options.model ?? ''
  const effort = selection?.reasoningEffort ?? options.reasoningEffort ?? ''
  const now = new Date()
  const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`
  const date = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
  const cwd = session?.header?.cwd ?? agent?.session?.header?.cwd ?? ''
  const sessionId = session?.id ?? agent?.id ?? ''
  const agentId = agent?.id ?? ''
  return {
    model: String(model),
    provider: String(provider),
    reasoning_effort: String(effort),
    time,
    date,
    cwd: String(cwd),
    sessionId: String(sessionId),
    session_id: String(sessionId),
    agentId: String(agentId),
    agent_id: String(agentId),
    turn: String(turn),
    step: String(step),
  }
}

// 正文里出现结束标签时转义，避免提前闭合外层 reminder 框。
function createReminder(text) {
  const escaped = text.replace(/<\/system-reminder\s*>/gi, tag => `<\\${tag.slice(1)}`)
  return createUserMessage({
    content: [{ type: 'text', text: `<system-reminder>\n${escaped}\n</system-reminder>` }],
    source: { kind: REMINDER_KIND, form: 'snapshot', sections: [{ name: REMINDER_KIND, text }] },
  })
}

export function apply(ctx, config) {
  let registrations = []
  let suppressDisposer

  const disposeAll = () => {
    for (const dispose of registrations) {
      try {
        dispose()
      } catch (_error) {
        // agent 自己的 scope 可能已经卸掉这层 effect。
      }
    }
    registrations = []
    if (suppressDisposer !== undefined) {
      try {
        suppressDisposer()
      } catch (_error) {
        // 同上。
      }
      suppressDisposer = undefined
    }
  }

  const textFor = (entry, mode, context) => {
    if (entry.kind !== 'custom' || entry.enabled !== true || entry.mode !== mode) return ''
    if (String(entry.content ?? '').trim() === '') return ''
    if (!matchesModel(entry.modelFilter, context.modelSelection, context.agent)) return ''
    const session = context.session ?? context.agent?.session
    const text = renderTemplate(String(entry.content), buildVariables({
      agent: context.agent,
      session,
      selection: context.modelSelection,
    }))
    return text.trim() === '' ? '' : text
  }

  // 全量先 dispose：同名 context 在同一 scope 重复注册会抛错，注册名用稳定的 id。
  const sync = () => {
    disposeAll()
    const entries = readEntries(config)
    const enabled = entries.filter(entry => entry?.enabled === true)

    let sectionIndex = 0
    let contextIndex = 0
    for (const entry of enabled) {
      if (entry.kind !== 'custom') continue
      if (entry.mode === 'section') {
        const index = sectionIndex++
        registrations.push(ctx.systemPrompt.section({
          name: `prompt-inject:${entry.id}`,
          order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') + 10 + index,
          interpolate: false,
          text: context => textFor(entry, 'section', context),
        }))
      } else if (entry.mode === 'context') {
        const index = contextIndex++
        registrations.push(ctx.systemPrompt.context({
          name: `prompt-inject:${entry.id}:context`,
          order: ctx.systemPrompt.getContextOrder('PLUGIN_CLIS') + 80 + index,
          interpolate: false,
          // 自己注册的 context 是 required，抑制内置运行时上下文时保留。
          required: true,
          text: context => textFor(entry, 'context', context),
        }))
      }
    }

    const runtimeEntry = entries.find(entry => entry.kind === 'runtime-context')
    if (runtimeEntry !== undefined && runtimeEntry.enabled !== true) {
      suppressDisposer = ctx.systemPrompt.suppressRuntimeContext()
    }
  }

  sync()
  ctx.on('loader/volatile-update', () => { sync() })
  ctx.effect(() => () => { disposeAll() }, 'prompt-inject: registrations')

  const builtinOff = (kind) => {
    const entry = readEntries(config).find(item => item?.kind === kind)
    return entry === undefined || entry.enabled !== true
  }

  const states = new Map()
  const agentRegistrations = new Map()

  const stateOf = (agentId) => {
    let state = states.get(agentId)
    if (state === undefined) {
      state = { steps: 0, lastInjectedAt: 0, injectedOnce: false, lastInput: '', entries: new Map() }
      states.set(agentId, state)
    }
    return state
  }

  const entryStateOf = (state, entryId) => {
    let value = state.entries.get(entryId)
    if (value === undefined) {
      value = { lastInjectedAt: 0, injectedOnce: false }
      state.entries.set(entryId, value)
    }
    return value
  }

  const triggerFires = (entry, payload, state, entryState) => {
    switch (entry.trigger) {
      case 'first-step-of-turn':
        return payload.step === 1
      case 'once-per-session':
        return !entryState.injectedOnce
      case 'interval': {
        const minutes = Math.max(1, Math.floor(Number(entry.intervalMinutes) || 1))
        return entryState.lastInjectedAt === 0
          || Date.now() - entryState.lastInjectedAt >= minutes * 60_000
      }
      case 'every-n-steps': {
        const every = Math.max(1, Math.floor(Number(entry.everyNSteps) || 1))
        return state.steps % every === 0
      }
      case 'after-tool':
        return payload.step > 1
      case 'every-step':
      default:
        return true
    }
  }

  // prepend 注册，排在 agent 内置监听器之前，才能看到它们这步放入的消息。
  const onPreStep = async (payload, next) => {
    const decision = await next()
    if (decision.kind === 'reject') return decision
    const entries = readEntries(config)
    let messages = decision.messages
    let changed = false

    if (builtinOff('time-context') && messages.some(message => message.source?.kind === 'time-context')) {
      messages = messages.filter(message => message.source?.kind !== 'time-context')
      changed = true
    }
    if (builtinOff('model-change') && messages.some(message => message.source?.kind === 'model-selection')) {
      messages = messages.filter(message => message.source?.kind !== 'model-selection')
      changed = true
    }

    const reminders = entries.filter(entry => entry?.kind === 'custom'
      && entry.enabled === true
      && entry.mode === 'reminder'
      && String(entry.content ?? '').trim() !== '')
    if (reminders.length > 0) {
      const state = stateOf(payload.agent.id)
      state.steps += 1
      const input = textOfMessages(payload.messages)
      if (input !== '') state.lastInput = input
      const candidate = input !== '' ? input : state.lastInput

      for (const entry of reminders) {
        if (!matchesModel(entry.modelFilter, payload.modelSelection, payload.agent)) continue
        if (!matchesKeyword(entry.keywordFilter, candidate)) continue
        const entryState = entryStateOf(state, entry.id)
        if (!triggerFires(entry, payload, state, entryState)) continue
        const text = renderTemplate(String(entry.content), buildVariables({
          agent: payload.agent,
          session: payload.agent.session,
          selection: payload.modelSelection,
          turn: payload.turn,
          step: payload.step,
        }))
        if (text.trim() === '') continue
        messages = [...messages, createReminder(text)]
        changed = true
        if (entry.trigger === 'once-per-session') entryState.injectedOnce = true
        if (entry.trigger === 'interval') entryState.lastInjectedAt = Date.now()
      }
    }

    return changed ? { ...decision, messages } : decision
  }

  const attach = (agent) => {
    if (agentRegistrations.has(agent.id)) return
    try {
      const dispose = agent.ctx.effect(
        () => agent.ctx.on('agent/pre-step', onPreStep, { prepend: true }),
        'prompt-inject: pre-step',
      )
      agentRegistrations.set(agent.id, dispose)
    } catch (error) {
      ctx.logger.warn('prompt-inject: could not attach to agent %s', agent.id)
      ctx.logger.warn(error)
    }
  }

  ctx.on('agent/created', ({ agent }) => { attach(agent) })
  ctx.on('agent/disposed', ({ agent }) => {
    agentRegistrations.delete(agent.id)
    states.delete(agent.id)
  })
  for (const agent of ctx.agents.list()) attach(agent)

  ctx.effect(() => () => {
    for (const dispose of agentRegistrations.values()) {
      try {
        dispose()
      } catch (_error) {
        // agent 自己的 scope 已经卸掉这层 effect。
      }
    }
    agentRegistrations.clear()
    states.clear()
  }, 'prompt-inject: agent hooks')
}
