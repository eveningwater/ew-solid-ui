import { batch, createSignal, onCleanup, type Accessor } from 'solid-js'
import { isString } from '@ew-color-picker/utils'

export type ChatRole = 'user' | 'assistant' | 'system'
export type ChatMessageStatus = 'loading' | 'streaming' | 'done' | 'error'

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  status: ChatMessageStatus
  createdAt: number
  meta?: Record<string, unknown>
}

export interface ChatRequestParams {
  /** 不含正在生成的 assistant 占位消息 */
  messages: ChatMessage[]
  signal: AbortSignal
}

export interface ChatOptions {
  /** 返回完整字符串，或返回逐块输出的字符串流 */
  request: (params: ChatRequestParams) => Promise<string | ReadableStream<string>>
  initialMessages?: ChatMessage[]
  /** 自定义消息 id，默认 `chat-{time}-{seq}` */
  createId?: () => string
  onError?: (error: Error) => void
}

export interface ChatInstance {
  messages: Accessor<ChatMessage[]>
  sending: Accessor<boolean>
  send: (content: string) => Promise<void>
  abort: () => void
  /** 重发最后一条用户消息，并移除其后的旧回答 */
  reload: () => Promise<void>
  clear: () => void
  setMessages: (messages: ChatMessage[]) => void
}

let seed = 0

const defaultCreateId = () => `chat-${Date.now().toString(36)}-${(seed += 1)}`

/**
 * 对话状态机：发送、流式追加、中止、重发。
 * 不依赖任何 UI，配合 Sender + BubbleList 即可拼出完整对话。
 */
export function createChat(options: ChatOptions): ChatInstance {
  const createId = options.createId ?? defaultCreateId
  const [messages, setMessages] = createSignal<ChatMessage[]>(options.initialMessages ?? [])
  const [sending, setSending] = createSignal(false)
  let controller: AbortController | undefined

  const update = (id: string, patch: Partial<ChatMessage>) => {
    setMessages(list => list.map(message => (message.id === id ? { ...message, ...patch } : message)))
  }

  const run = async (history: ChatMessage[]) => {
    const placeholder: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      status: 'loading',
      createdAt: Date.now(),
    }
    const current = new AbortController()
    controller = current
    batch(() => {
      setMessages([...history, placeholder])
      setSending(true)
    })

    try {
      const result = await options.request({ messages: history, signal: current.signal })
      if (isString(result)) {
        update(placeholder.id, { content: result, status: 'done' })
        return
      }

      update(placeholder.id, { status: 'streaming' })
      const reader = result.getReader()
      let text = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done || current.signal.aborted) break
        text += value
        update(placeholder.id, { content: text, status: 'streaming' })
      }
      update(placeholder.id, { content: text, status: 'done' })
    } catch (error) {
      if (current.signal.aborted) {
        update(placeholder.id, { status: 'done' })
      } else {
        update(placeholder.id, { status: 'error' })
        options.onError?.(error instanceof Error ? error : new Error(String(error)))
      }
    } finally {
      if (controller === current) {
        controller = undefined
        setSending(false)
      }
    }
  }

  const send = async (content: string) => {
    const text = content.trim()
    if (!text || sending()) return
    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: text,
      status: 'done',
      createdAt: Date.now(),
    }
    await run([...messages(), userMessage])
  }

  const abort = () => {
    const current = controller
    if (!current) return
    current.abort()
    controller = undefined
    batch(() => {
      setSending(false)
      setMessages(list =>
        list.map(message =>
          message.status === 'loading' || message.status === 'streaming'
            ? { ...message, status: 'done' }
            : message,
        ),
      )
    })
  }

  const reload = async () => {
    if (sending()) return
    const list = messages()
    let index = list.length - 1
    while (index >= 0 && list[index].role !== 'user') index -= 1
    if (index < 0) return
    await run(list.slice(0, index + 1))
  }

  const clear = () => {
    abort()
    setMessages([])
  }

  const replaceMessages = (next: ChatMessage[]) => {
    setMessages(next)
  }

  onCleanup(() => {
    controller?.abort()
    controller = undefined
  })

  return { messages, sending, send, abort, reload, clear, setMessages: replaceMessages }
}
