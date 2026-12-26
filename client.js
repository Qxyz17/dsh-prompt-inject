/**
 * Settings 下的「提示词注入」页。每次保存整体替换 entries 数组。
 */
window.__ModuleLoader__.load({
  id: 'dsh-prompt-inject',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'promptInject'
    const ENTRY = 'dsh-prompt-inject'

    const en = {
      nav: 'Prompt injection',
      loading: 'Loading prompt injection settings…',
      unavailable: 'Prompt injection settings are unavailable.',
      readOnly: 'This deployment stores settings read-only.',
      saveFailed: 'The deployment did not accept these values; they were left for you to correct.',
      save: 'Save',
      saving: 'Saving…',
      sectionIntro: 'Manage the text injected into model requests. Changes take effect as soon as you save.',
      builtinSection: 'Built-in injection',
      builtinHint: 'DSH injects these on its own. Switch them off here if you do not want them; you cannot edit or remove them.',
      customSection: 'Your entries',
      customHint: 'Each entry is delivered independently. Reorder them with the arrows, or duplicate an entry to start a new one.',
      addEntry: 'Add entry',
      entriesEmpty: 'No custom entries yet. Add one to inject your own text.',
      builtinBadge: 'Built-in',
      kindCustom: 'Custom',
      kindTimeContext: 'Time context',
      kindModelChange: 'Model-change notice',
      kindRuntimeContext: 'Built-in runtime context',
      title: 'Title',
      titleHint: 'A short name for this entry, shown only here.',
      content: 'Injected text',
      contentHint: 'Text added to each request. Supports {{model}}, {{provider}}, {{reasoning_effort}}, {{time}}, {{date}}, {{cwd}}, {{sessionId}}, {{agentId}}, {{turn}}, and {{step}}. {{turn}} and {{step}} are available in reminder messages only. Unsupported placeholders stay unchanged.',
      mode: 'Delivery',
      modeHint: 'A system-prompt section is cached with the prompt; a runtime context snapshot appears with the runtime context; a reminder adds a user message at a step, where the trigger and keyword filters apply.',
      modeSection: 'System prompt section',
      modeContext: 'Runtime context snapshot',
      modeReminder: 'Reminder message',
      trigger: 'Trigger',
      triggerHint: 'When a reminder message is added.',
      triggerEveryStep: 'Every step',
      triggerFirstStepOfTurn: 'First step of each turn',
      triggerOncePerSession: 'Once per session',
      triggerInterval: 'On an interval',
      triggerEveryNSteps: 'Every N steps',
      triggerAfterTool: 'After tool calls (step 2+ in a turn)',
      intervalMinutes: 'Interval in minutes',
      intervalMinutesHint: 'Minimum minutes between interval-triggered reminders in one session. Counters reset when the agent ends or DSH restarts.',
      everyNSteps: 'Every N steps',
      everyNStepsHint: 'Counts steps in one session and injects on the Nth, 2×Nth, … step. Counters reset when the agent ends or DSH restarts.',
      modelFilter: 'Model filter',
      modelFilterHint: 'Comma-separated models or provider/model patterns; * matches any text. Empty means every model.',
      keywordFilter: 'Keyword filter',
      keywordFilterHint: "Comma- or newline-separated keywords matched case-insensitively against the step input (or the session's most recent input when the step has no new input); empty means every message.",
      timeContextHint: 'Includes the built-in current-time and elapsed-time reading in each step.',
      modelChangeNoticeHint: 'Includes the built-in notice when a session continues on a different model.',
      runtimeContextHint: 'Includes optional DSH runtime-context contributions such as harness paths. Required contexts, including the working directory and your own context-snapshot entries, are kept either way.',
      moveUp: 'Move up',
      moveDown: 'Move down',
      duplicateEntry: 'Duplicate entry',
      removeEntry: 'Remove entry',
      expand: 'Show details',
      collapse: 'Hide details',
      invalidNumber: 'Enter a whole number of at least 1.',
    }

    const zh = {
      nav: '提示词注入',
      loading: '正在加载提示词注入设置…',
      unavailable: '提示词注入设置不可用。',
      readOnly: '本部署的设置为只读。',
      saveFailed: '本部署没有接受这些值，已保留供你修改。',
      save: '保存',
      saving: '保存中…',
      sectionIntro: '管理注入模型请求的文本。保存后立即生效。',
      builtinSection: '内置注入',
      builtinHint: 'DSH 自身会注入这些内容。如果不需要，在这里关闭即可；它们不能编辑或删除。',
      customSection: '自定义条目',
      customHint: '每个条目独立注入。用箭头调整顺序，或复制某个条目快速新建。',
      addEntry: '添加条目',
      entriesEmpty: '还没有自定义条目。添加一个即可注入你自己的文本。',
      builtinBadge: '内置',
      kindCustom: '自定义',
      kindTimeContext: '时间上下文',
      kindModelChange: '模型切换提示',
      kindRuntimeContext: '内置运行时上下文',
      title: '标题',
      titleHint: '该条目的简短名称，仅在此处显示。',
      content: '注入内容',
      contentHint: '添加到每次请求的文本。支持 {{model}}、{{provider}}、{{reasoning_effort}}、{{time}}、{{date}}、{{cwd}}、{{sessionId}}、{{agentId}}、{{turn}}、{{step}}；{{turn}} 与 {{step}} 仅在提醒消息中可用。未支持的占位符保持原样。',
      mode: '注入形态',
      modeHint: '系统提示词片段随系统提示词缓存；运行时上下文快照随运行时上下文一起出现；提醒会在某一步追加一条用户消息，触发条件与关键词过滤只对它生效。',
      modeSection: '系统提示词片段',
      modeContext: '运行时上下文快照',
      modeReminder: '提醒消息',
      trigger: '触发条件',
      triggerHint: '提醒消息在什么时机追加。',
      triggerEveryStep: '每一步',
      triggerFirstStepOfTurn: '每轮第一步',
      triggerOncePerSession: '每个会话一次',
      triggerInterval: '按时间间隔',
      triggerEveryNSteps: '每 N 步',
      triggerAfterTool: '工具调用之后（每轮第 2 步起）',
      intervalMinutes: '间隔（分钟）',
      intervalMinutesHint: '同一会话中两条间隔提醒之间的最小分钟数。agent 结束或 DSH 重启后计数重置。',
      everyNSteps: '每 N 步',
      everyNStepsHint: '按会话累计步数，在第 N、2N……步注入。agent 结束或 DSH 重启后计数重置。',
      modelFilter: '模型筛选',
      modelFilterHint: '逗号分隔的模型名或 provider/model 模式，* 匹配任意文本；留空表示所有模型。',
      keywordFilter: '关键词筛选',
      keywordFilterHint: '逗号或换行分隔的关键词，不区分大小写，匹配当前步的输入（该步没有新输入时取会话最近一次输入）；留空表示全部。',
      timeContextHint: '每步包含内置的当前时间与耗时信息。',
      modelChangeNoticeHint: '会话切换到不同模型时包含内置提示消息。',
      runtimeContextHint: '包含可选的 DSH 运行时上下文（如 harness 路径）。工作目录以及你自己的上下文快照条目属于必需项，关闭后仍会保留。',
      moveUp: '上移',
      moveDown: '下移',
      duplicateEntry: '复制条目',
      removeEntry: '删除条目',
      expand: '展开详情',
      collapse: '收起详情',
      invalidNumber: '请输入大于等于 1 的整数。',
    }

    const STYLE = `
.dsh-pi-form { display: flex; flex-direction: column; padding-top: 4px; }
.dsh-pi-notice { margin: 0 0 12px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.dsh-pi-intro { margin: 0 0 20px; font-size: 13px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.dsh-pi-group { margin: 20px 0 4px; font-size: 13px; font-weight: 600; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.dsh-pi-grouphint { margin: 2px 0 10px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.dsh-pi-entry { border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); margin-bottom: 10px; overflow: hidden; }
.dsh-pi-entry-head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; }
.dsh-pi-entry-title { flex: 1; min-width: 0; margin: 0; font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--dsw-alias-label-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-pi-badge { flex: none; padding: 1px 7px; border-radius: 999px; border: 0.5px solid var(--dsw-alias-border-l2); font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.dsh-pi-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.dsh-pi-iconbtn { appearance: none; width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 1; cursor: pointer; }
.dsh-pi-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.dsh-pi-iconbtn:disabled { opacity: 0.35; cursor: default; }
.dsh-pi-iconbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-pi-body { padding: 2px 12px 12px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-pi-field { display: flex; flex-direction: column; gap: 6px; padding: 10px 0; }
.dsh-pi-field + .dsh-pi-field { border-top: 0.5px solid var(--dsw-alias-border-l2); }
.dsh-pi-head { display: flex; align-items: center; gap: 8px; }
.dsh-pi-label { flex: 1; min-width: 0; margin: 0; font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.dsh-pi-hint { margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.dsh-pi-invalid { margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-state-error-primary); }
.dsh-pi-input, .dsh-pi-select, .dsh-pi-textarea { box-sizing: border-box; width: 100%; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 1.5; padding: 0 12px; }
.dsh-pi-input, .dsh-pi-select { height: 34px; }
.dsh-pi-textarea { padding: 8px 12px; min-height: 110px; resize: vertical; }
.dsh-pi-input:focus-visible, .dsh-pi-select:focus-visible, .dsh-pi-textarea:focus-visible { outline: none; border-color: var(--dsw-alias-brand-primary); }
.dsh-pi-input[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
.dsh-pi-input:disabled, .dsh-pi-select:disabled, .dsh-pi-textarea:disabled { color: var(--dsw-alias-label-secondary); cursor: default; }
.dsh-pi-switch { position: relative; flex: none; width: 36px; height: 20px; padding: 0; border: 0; border-radius: 999px; background: var(--dsw-alias-border-l2); cursor: pointer; }
.dsh-pi-switch::before { content: ''; position: absolute; inset: -4px; }
.dsh-pi-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }
.dsh-pi-switch:disabled { opacity: 0.4; cursor: default; }
.dsh-pi-switch-dot { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-base); transition: transform 120ms ease; }
.dsh-pi-switch[aria-checked='true'] .dsh-pi-switch-dot { transform: translateX(16px); }
.dsh-pi-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-pi-add { appearance: none; align-self: flex-start; margin-top: 4px; padding: 6px 14px; border: 0.5px dashed var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 13px; line-height: 1.5; cursor: pointer; }
.dsh-pi-add:disabled { opacity: 0.4; cursor: default; }
.dsh-pi-add:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-pi-footer { display: flex; align-items: center; gap: 8px; padding-top: 20px; }
.dsh-pi-failed { flex: 1; min-width: 0; margin: 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-state-error-primary); }
.dsh-pi-save { appearance: none; border: 1px solid transparent; border-radius: 8px; padding: 5px 14px; font: inherit; font-size: 13px; line-height: 1.5; cursor: pointer; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); }
.dsh-pi-save:disabled { opacity: 0.4; cursor: default; }
.dsh-pi-save:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
@media (prefers-reduced-motion: reduce) { .dsh-pi-switch-dot { transition: none; } }
`

    const BUILTIN_KINDS = ['time-context', 'model-change', 'runtime-context']

    function newId() {
      return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    }

    function newEntry() {
      return {
        id: newId(), kind: 'custom', enabled: true, title: '', content: '',
        mode: 'section', trigger: 'every-step', intervalMinutes: 10,
        everyNSteps: 5, modelFilter: '', keywordFilter: '',
      }
    }

    function PromptInjectSettings(props) {
      const { t } = props
      const snapshot = props.usePromptInject(value => value)
      const [draft, setDraft] = React.useState(null)
      const [saving, setSaving] = React.useState(false)
      const [failed, setFailed] = React.useState(false)
      const [expanded, setExpanded] = React.useState({})
      const prefix = React.useId()

      if (snapshot.status === 'loading') {
        return h('p', { className: 'dsh-pi-notice', role: 'status' }, t('loading'))
      }
      if (snapshot.status !== 'ready') {
        return h('p', { className: 'dsh-pi-notice', role: 'status' }, t('unavailable'))
      }

      const accepted = Array.isArray(snapshot.value?.entries) ? snapshot.value.entries : []
      const writable = snapshot.writable === true
      const disabled = !writable || saving
      const entries = draft === null ? accepted : draft

      const update = (producer) => {
        setFailed(false)
        setDraft(previous => {
          const base = previous === null ? accepted.map(entry => ({ ...entry })) : previous
          return producer(base.map(entry => ({ ...entry })))
        })
      }

      const editField = (id, field, value) => {
        update(list => list.map(entry => entry.id === id ? { ...entry, [field]: value } : entry))
      }

      const numberInvalid = (text) => {
        const trimmed = String(text ?? '').trim()
        if (!/^\d+$/.test(trimmed)) return true
        const parsed = Number(trimmed)
        return !Number.isSafeInteger(parsed) || parsed < 1
      }
      const hasInvalidNumber = entries.some(entry => entry.kind === 'custom'
        && entry.mode === 'reminder'
        && ((entry.trigger === 'interval' && numberInvalid(entry.intervalMinutes))
          || (entry.trigger === 'every-n-steps' && numberInvalid(entry.everyNSteps))))

      const canSave = writable && !saving && !hasInvalidNumber && draft !== null

      const onSave = () => {
        if (!canSave) return
        setSaving(true)
        setFailed(false)
        Promise.resolve(props.save([{ op: 'set', path: ['entries'], value: entries }], snapshot.revision))
          .then((acceptedSave) => {
            if (acceptedSave) setDraft(null)
            else setFailed(true)
          }, () => { setFailed(true) })
          .finally(() => { setSaving(false) })
      }

      const addEntry = () => { update(list => [...list, newEntry()]) }
      const removeEntry = (id) => { update(list => list.filter(entry => entry.id !== id)) }
      const duplicateEntry = (id) => {
        update(list => {
          const index = list.findIndex(entry => entry.id === id)
          if (index < 0) return list
          const copy = { ...list[index], id: newId(), title: `${list[index].title ?? ''} (copy)` }
          const next = [...list]
          next.splice(index + 1, 0, copy)
          return next
        })
      }
      const move = (id, delta) => {
        update(list => {
          const index = list.findIndex(entry => entry.id === id)
          const target = index + delta
          if (index < 0 || target < 0 || target >= list.length) return list
          if (BUILTIN_KINDS.includes(list[index].kind) || BUILTIN_KINDS.includes(list[target].kind)) return list
          const next = [...list]
          ;[next[index], next[target]] = [next[target], next[index]]
          return next
        })
      }
      const toggleEntry = (id) => {
        update(list => list.map(entry => entry.id === id ? { ...entry, enabled: entry.enabled !== true } : entry))
      }
      const toggleExpanded = (id) => {
        setExpanded(previous => ({ ...previous, [id]: previous[id] !== true }))
      }

      const switchButton = (id, hintId, checked, onToggle) => h('button', {
        type: 'button', role: 'switch', className: 'dsh-pi-switch', disabled,
        'aria-checked': checked === true,
        'aria-labelledby': `${id}-label`,
        ...(hintId ? { 'aria-describedby': hintId } : {}),
        onClick: onToggle,
      }, h('span', { className: 'dsh-pi-switch-dot', 'aria-hidden': 'true' }))

      const iconButton = (key, label, glyph, onClick, isDisabled) => h('button', {
        key, type: 'button', className: 'dsh-pi-iconbtn', title: label, 'aria-label': label,
        disabled: disabled || isDisabled, onClick,
      }, glyph)

      const inputField = (id, label, hint, value, onChange, placeholder) => h('div', { className: 'dsh-pi-field' },
        h('div', { className: 'dsh-pi-head' },
          h('label', { className: 'dsh-pi-label', htmlFor: id }, label)),
        h('input', {
          id, type: 'text', className: 'dsh-pi-input', disabled, value: String(value ?? ''),
          placeholder: placeholder ?? '',
          ...(hint ? { 'aria-describedby': `${id}-hint` } : {}),
          onChange: event => onChange(event.currentTarget.value),
        }),
        hint ? h('p', { id: `${id}-hint`, className: 'dsh-pi-hint' }, hint) : null)

      const numberField = (id, label, hint, entry, field) => {
        const raw = entry[field]
        const invalid = numberInvalid(raw)
        return h('div', { className: 'dsh-pi-field' },
          h('div', { className: 'dsh-pi-head' },
            h('label', { className: 'dsh-pi-label', htmlFor: id }, label)),
          h('input', {
            id, type: 'number', min: 1, step: 1, inputMode: 'numeric', className: 'dsh-pi-input', disabled,
            value: String(raw ?? ''), 'aria-invalid': invalid ? true : undefined,
            'aria-describedby': `${id}-hint`,
            onChange: event => editField(entry.id, field, event.currentTarget.value),
          }),
          invalid
            ? h('p', { id: `${id}-hint`, className: 'dsh-pi-invalid', role: 'status' }, t('invalidNumber'))
            : (hint ? h('p', { id: `${id}-hint`, className: 'dsh-pi-hint' }, hint) : null))
      }

      const selectField = (id, label, hint, value, options, onChange) => h('div', { className: 'dsh-pi-field' },
        h('div', { className: 'dsh-pi-head' },
          h('label', { className: 'dsh-pi-label', htmlFor: id }, label)),
        h('select', {
          id, className: 'dsh-pi-select', disabled, value: String(value ?? ''),
          ...(hint ? { 'aria-describedby': `${id}-hint` } : {}),
          onChange: event => onChange(event.currentTarget.value),
        }, options.map(option => h('option', { key: option.value, value: option.value }, option.label))),
        hint ? h('p', { id: `${id}-hint`, className: 'dsh-pi-hint' }, hint) : null)

      const kindLabel = (kind) => ({
        custom: t('kindCustom'),
        'time-context': t('kindTimeContext'),
        'model-change': t('kindModelChange'),
        'runtime-context': t('kindRuntimeContext'),
      }[kind] ?? kind)

      const builtinHintFor = (kind) => ({
        'time-context': t('timeContextHint'),
        'model-change': t('modelChangeNoticeHint'),
        'runtime-context': t('runtimeContextHint'),
      }[kind] ?? '')

      const titleFor = (entry) => (String(entry.title ?? '').trim() !== '' ? entry.title : kindLabel(entry.kind))

      const builtinRow = (entry) => {
        const id = `${prefix}-${entry.id}`
        const open = expanded[entry.id] === true
        return h('div', { key: entry.id, className: 'dsh-pi-entry' },
          h('div', { className: 'dsh-pi-entry-head' },
            h('span', { className: 'dsh-pi-entry-title', id: `${id}-label` }, titleFor(entry)),
            h('span', { className: 'dsh-pi-badge' }, t('builtinBadge')),
            switchButton(id, open ? `${id}-hint` : undefined,
              entry.enabled === true, () => { if (writable && !saving) toggleEntry(entry.id) }),
            iconButton(`${id}-expand`, open ? t('collapse') : t('expand'), open ? '▴' : '▾',
              () => toggleExpanded(entry.id), false)),
          open ? h('div', { className: 'dsh-pi-body' },
            h('p', { id: `${id}-hint`, className: 'dsh-pi-hint' }, builtinHintFor(entry.kind))) : null)
      }

      const customRow = (entry, index, count) => {
        const id = `${prefix}-${entry.id}`
        const open = expanded[entry.id] === true
        const mode = String(entry.mode ?? '')
        const trigger = String(entry.trigger ?? '')
        return h('div', { key: entry.id, className: 'dsh-pi-entry' },
          h('div', { className: 'dsh-pi-entry-head' },
            h('span', { className: 'dsh-pi-entry-title', id: `${id}-label` }, titleFor(entry)),
            h('div', { className: 'dsh-pi-actions' },
              iconButton(`${id}-up`, t('moveUp'), '↑', () => move(entry.id, -1), index === 0),
              iconButton(`${id}-down`, t('moveDown'), '↓', () => move(entry.id, 1), index === count - 1),
              iconButton(`${id}-duplicate`, t('duplicateEntry'), '⧉', () => duplicateEntry(entry.id), false),
              iconButton(`${id}-remove`, t('removeEntry'), '×', () => removeEntry(entry.id), false),
              iconButton(`${id}-expand`, open ? t('collapse') : t('expand'), open ? '▴' : '▾',
                () => toggleExpanded(entry.id), false),
              switchButton(id, undefined,
                entry.enabled === true, () => { if (writable && !saving) toggleEntry(entry.id) }))),
          open ? h('div', { className: 'dsh-pi-body' },
            inputField(`${id}-title`, t('title'), t('titleHint'), entry.title,
              value => editField(entry.id, 'title', value)),
            h('div', { className: 'dsh-pi-field' },
              h('div', { className: 'dsh-pi-head' },
                h('label', { className: 'dsh-pi-label', htmlFor: `${id}-content` }, t('content'))),
              h('textarea', {
                id: `${id}-content`, className: 'dsh-pi-textarea', rows: 6, spellCheck: false, disabled,
                value: String(entry.content ?? ''),
                'aria-describedby': `${id}-content-hint`,
                onChange: event => editField(entry.id, 'content', event.currentTarget.value),
              }),
              h('p', { id: `${id}-content-hint`, className: 'dsh-pi-hint' }, t('contentHint'))),
            selectField(`${id}-mode`, t('mode'), t('modeHint'), entry.mode, [
              { value: 'section', label: t('modeSection') },
              { value: 'context', label: t('modeContext') },
              { value: 'reminder', label: t('modeReminder') },
            ], value => editField(entry.id, 'mode', value)),
            mode === 'reminder'
              ? selectField(`${id}-trigger`, t('trigger'), t('triggerHint'), entry.trigger, [
                { value: 'every-step', label: t('triggerEveryStep') },
                { value: 'first-step-of-turn', label: t('triggerFirstStepOfTurn') },
                { value: 'once-per-session', label: t('triggerOncePerSession') },
                { value: 'interval', label: t('triggerInterval') },
                { value: 'every-n-steps', label: t('triggerEveryNSteps') },
                { value: 'after-tool', label: t('triggerAfterTool') },
              ], value => editField(entry.id, 'trigger', value))
              : null,
            mode === 'reminder' && trigger === 'interval'
              ? numberField(`${id}-interval`, t('intervalMinutes'), t('intervalMinutesHint'), entry, 'intervalMinutes')
              : null,
            mode === 'reminder' && trigger === 'every-n-steps'
              ? numberField(`${id}-everyN`, t('everyNSteps'), t('everyNStepsHint'), entry, 'everyNSteps')
              : null,
            inputField(`${id}-modelFilter`, t('modelFilter'), t('modelFilterHint'), entry.modelFilter,
              value => editField(entry.id, 'modelFilter', value), 'deepseek-chat, deepseek/*'),
            mode === 'reminder'
              ? inputField(`${id}-keywordFilter`, t('keywordFilter'), t('keywordFilterHint'), entry.keywordFilter,
                value => editField(entry.id, 'keywordFilter', value), 'deploy, review')
              : null)
          : null)
      }

      const builtins = entries.filter(entry => BUILTIN_KINDS.includes(entry.kind))
      const customs = entries.filter(entry => !BUILTIN_KINDS.includes(entry.kind))

      return h(React.Fragment, null,
        h('style', null, STYLE),
        h('div', { className: 'dsh-pi-form' },
          writable ? null : h('p', { className: 'dsh-pi-notice', role: 'status' }, t('readOnly')),
          h('p', { className: 'dsh-pi-intro' }, t('sectionIntro')),
          h('h4', { className: 'dsh-pi-group' }, t('builtinSection')),
          h('p', { className: 'dsh-pi-grouphint' }, t('builtinHint')),
          builtins.map(builtinRow),
          h('h4', { className: 'dsh-pi-group' }, t('customSection')),
          h('p', { className: 'dsh-pi-grouphint' }, t('customHint')),
          customs.length === 0 ? h('p', { className: 'dsh-pi-hint' }, t('entriesEmpty')) : null,
          customs.map((entry, index) => customRow(entry, index, customs.length)),
          h('button', {
            type: 'button', className: 'dsh-pi-add', disabled,
            onClick: addEntry,
          }, `+ ${t('addEntry')}`),
          h('div', { className: 'dsh-pi-footer' },
            failed ? h('p', { className: 'dsh-pi-failed', role: 'status' }, t('saveFailed')) : null,
            h('button', {
              type: 'button', className: 'dsh-pi-save', disabled: !canSave,
              onClick: onSave,
            }, saving ? t('saving') : t('save')))))
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'prompt-inject: dictionaries')
        const form = ctx.configForms.get(ENTRY)
        // 只在 Host 提供本行的 volatile settings 命名空间时注册页面。
        ctx.effect(() => ctx.configForms.whileServed([ENTRY], () => ctx.slots.inject(
          'settings.section',
          () => ctx.slots.register({
            name: 'settings.section',
            id: 'prompt-inject',
            order: 30,
            label: () => ctx.locale.bind(NS)('nav'),
            locale: NS,
            inject: () => ({
              hooks: { promptInject: form },
              save: (ops, revision) => form.mutate(ops, revision),
            }),
          }, PromptInjectSettings),
        )), 'prompt-inject: settings page')
      },
    }
  },
})
