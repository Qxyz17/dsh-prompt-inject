# dsh-prompt-inject

在 **设置 → 提示词注入** 管理多条注入规则。保存后立即生效，字段是 volatile，不会重载插件。

条目分两类：

- 内置条目：时间上下文、模型切换提示、内置运行时上下文。DSH 自带这些注入，这里只能开关，不能编辑或删除。
- 自定义条目：自己添加的文本，可增删改、排序、复制。每条独立投递。

## 自定义条目的三种形态

- **系统提示词片段**（`section`）：追加到部署 persona 之后，随系统提示词缓存。
- **运行时上下文快照**（`context`）：作为一条 runtime context 加入当前会话。
- **提醒消息**（`reminder`）：在某一步追加一条 `<system-reminder>` 用户消息。触发条件和关键词筛选只对这种形态生效。

## 提醒触发条件

| 选项 | 行为 |
| --- | --- |
| 每一步 | 每个步骤都注入 |
| 每轮第一步 | 每个 turn 的第 1 步注入 |
| 每个会话一次 | 同一会话（agent）只注入一次 |
| 按时间间隔 | 距上一次注入超过「间隔（分钟）」后注入 |
| 每 N 步 | 按会话累计步数，在第 N、2N……步注入 |
| 工具调用之后 | 同一轮中第 2 步起，每个后续步骤都注入 |

## 变量

注入文本支持以下占位符，未知占位符原样保留：

| 变量 | 值 |
| --- | --- |
| `{{model}}` | 当前模型 id |
| `{{provider}}` | provider 路由 |
| `{{reasoning_effort}}` | reasoning effort（如有） |
| `{{time}}` | Host 本机时间 `HH:mm:ss` |
| `{{date}}` | Host 本机日期 `YYYY-MM-DD` |
| `{{cwd}}` | 会话工作目录 |
| `{{sessionId}}`、`{{session_id}}` | 会话 id |
| `{{agentId}}`、`{{agent_id}}` | agent id |
| `{{turn}}`、`{{step}}` | 当前 turn / step（仅提醒消息可用，其他形态为空） |

## 筛选

- **模型筛选**：逗号分隔的模型名或 `provider/model`，`*` 是通配符；留空表示所有模型。三种形态都适用。
- **关键词筛选**：逗号或换行分隔，不区分大小写，匹配当前步的输入（该步没有新输入时取会话最近一次输入）；留空表示不过滤。仅提醒消息适用。

## 内置条目

三个内置条目是正向开关：打开表示保留，关闭表示移除或抑制。

- **时间上下文**：关闭后从每步的 pre-step 决策中移除 `time-context` 消息。
- **模型切换提示**：关闭后移除 `model-selection` 通知。
- **内置运行时上下文**：关闭后抑制可选的 DSH 运行时上下文贡献。工作目录等必需上下文仍保留；自定义条目里注册的上下文快照也是 required，不受影响。

这些开关独立于条目启用状态，即使所有自定义条目都关闭也生效。

## 说明

- 系统提示词片段和运行时上下文在每次组装提示词时生效，不响应步数、时间、工具调用或关键词条件。
- 在片段里用 `{{time}}`、`{{date}}` 会让每次组装的文本都变，DSH 会据此发送替换先前指令的系统更新。不希望频繁变化就只在提醒消息里用。
- 触发计数、上次注入时间和最近一次输入文本在 Host 进程内存里，DSH 重启或 agent 结束会重置。
- 在插件页面禁用本插件的行会卸载插件，所有注入和内置开关都会停止。
- 关键词筛选基于当前步的输入；运行时上下文形态读不到对话消息，所以忽略关键词筛选。

## English

`dsh-prompt-inject` manages injection rules under **Settings → Prompt injection**. Changes apply immediately.

- Built-in entries (time context, model-change notice, built-in runtime context) can only be toggled. Custom entries can be added, edited, reordered, duplicated, and removed.
- Custom delivery: **System prompt section** (cached after the deployment persona), **Runtime context snapshot**, or **Reminder message** (a `<system-reminder>` user message).
- Triggers and the keyword filter apply to reminder messages only; the model filter applies to all forms.
- Placeholders: `{{model}}`, `{{provider}}`, `{{reasoning_effort}}`, `{{time}}`, `{{date}}`, `{{cwd}}`, `{{sessionId}}`/`{{session_id}}`, `{{agentId}}`/`{{agent_id}}`, `{{turn}}`, `{{step}}`. Unknown ones stay literal; `{{turn}}` and `{{step}}` are reminder-only.
- Built-in switches are affirmative: turning one off removes or suppresses that built-in content. They work even when every custom entry is off.
- Counters and last-injection times live in Host memory and reset when the agent ends or DSH restarts.
