import type { ChatRequestParams } from 'ew-solid-ui/headless'
import { CHAT_TEXT, type ChatLang } from './i18n'
import type { ChatSettings } from './storage'

interface OpenRouterChunk {
  choices?: Array<{ delta?: { content?: string } }>
}

/** 把 SSE 行解析成正文增量；无法解析的行直接跳过 */
const readSseChunk = (line: string): { done: boolean; text: string } => {
  const trimmed = line.trim()
  if (!trimmed.startsWith('data:')) return { done: false, text: '' }
  const data = trimmed.slice(5).trim()
  if (!data) return { done: false, text: '' }
  if (data === '[DONE]') return { done: true, text: '' }
  try {
    const payload = JSON.parse(data) as OpenRouterChunk
    return { done: false, text: payload.choices?.[0]?.delta?.content ?? '' }
  } catch {
    return { done: false, text: '' }
  }
}

/** 真实模型：POST 到 OpenAI 兼容接口，边读 SSE 边吐出增量 */
const createRemoteStream = async (
  settings: ChatSettings,
  history: Array<{ role: string; content: string }>,
  signal: AbortSignal,
): Promise<ReadableStream<string>> => {
  const response = await fetch(settings.baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
      ...(typeof location === 'undefined'
        ? {}
        : { 'HTTP-Referer': location.origin, 'X-Title': 'ew-solid-ui chat' }),
    },
    body: JSON.stringify({ model: settings.model, stream: true, messages: history }),
    signal,
  })

  if (!response.ok || !response.body) {
    const detail = await response.text().catch(() => '')
    throw new Error(`${response.status} ${response.statusText}${detail ? ` · ${detail.slice(0, 160)}` : ''}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  return new ReadableStream<string>({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            controller.close()
            return
          }
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''
          let text = ''
          let finished = false
          for (const line of lines) {
            const chunk = readSseChunk(line)
            text += chunk.text
            if (chunk.done) finished = true
          }
          if (text) {
            controller.enqueue(text)
            if (finished) controller.close()
            return
          }
          if (finished) {
            controller.close()
            return
          }
        }
      } catch (error) {
        controller.error(error)
      }
    },
    cancel() {
      void reader.cancel()
    },
  })
}

/** 演示模式：按字符节奏吐出内置文案，保证没有 Key 时也能完整走通交互 */
const createDemoStream = (lang: ChatLang, question: string, signal: AbortSignal) => {
  const content = CHAT_TEXT[lang].demoReply(question)
  let index = 0
  let timer: number | undefined

  return new ReadableStream<string>({
    start(controller) {
      const tick = () => {
        if (signal.aborted) {
          controller.close()
          return
        }
        index = Math.min(content.length, index + 3)
        controller.enqueue(content.slice(index - 3, index))
        if (index >= content.length) controller.close()
        else timer = window.setTimeout(tick, 16)
      }
      // 稍作停顿，模拟首字延迟
      timer = window.setTimeout(tick, 260)
    },
    cancel() {
      window.clearTimeout(timer)
    },
  })
}

/**
 * 构造 createChat 需要的 request：有 Key 走真实模型，没有 Key 走演示模式。
 * 两者都返回增量字符串流，因此 UI 只需要处理一种形态。
 */
export const createChatRequest =
  (options: { getSettings: () => ChatSettings; lang: () => ChatLang }) =>
  async ({ messages, signal }: ChatRequestParams): Promise<ReadableStream<string>> => {
    const history = messages
      .filter(message => message.content.trim())
      .map(message => ({ role: message.role, content: message.content.trim() }))
    const settings = options.getSettings()

    if (!settings.apiKey.trim()) {
      const question = [...history].reverse().find(message => message.role === 'user')?.content ?? ''
      return createDemoStream(options.lang(), question, signal)
    }

    return createRemoteStream(settings, history, signal)
  }