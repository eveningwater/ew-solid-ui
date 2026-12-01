import type { ChatMessage } from 'ew-solid-ui/headless'
import { API_KEY, BASE_URL, MODEL } from './config'

export interface ChatSession {
  id: string
  /** 自定义标题；不传时用首条用户消息自动生成 */
  title?: string
  createdAt: number
  messages: ChatMessage[]
}

export interface ChatSettings {
  apiKey: string
  model: string
  baseUrl: string
}

export const DEFAULT_SETTINGS: ChatSettings = {
  apiKey: API_KEY,
  model: MODEL,
  baseUrl: BASE_URL,
}

const canStore = () => typeof localStorage !== 'undefined'

const read = <T>(key: string, fallback: T): T => {
  if (!canStore()) return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = (key: string, value: unknown) => {
  if (!canStore()) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 配额满或隐私模式下写入失败：不影响当前会话继续使用
  }
}

/** 刷新页面后把未完成的流式消息标记为已完成，避免永远显示加载中 */
const normalizeMessages = (messages: ChatMessage[]): ChatMessage[] =>
  messages
    .filter(message => typeof message?.content === 'string')
    .map(message =>
      message.status === 'loading' || message.status === 'streaming'
        ? { ...message, status: 'done' }
        : message,
    )

export const loadSessions = (key: string): ChatSession[] =>
  read<ChatSession[]>(key, [])
    .filter(session => Boolean(session?.id))
    .map(session => ({ ...session, messages: normalizeMessages(session.messages ?? []) }))

export const saveSessions = (key: string, sessions: ChatSession[]) => write(key, sessions)

export const loadSettings = (key: string): ChatSettings => ({
  ...DEFAULT_SETTINGS,
  ...read<Partial<ChatSettings>>(key, {}),
})

export const saveSettings = (key: string, settings: ChatSettings) => write(key, settings)

export const createSession = (): ChatSession => ({
  id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
  createdAt: Date.now(),
  messages: [],
})