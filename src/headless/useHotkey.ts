import { createEffect, onCleanup } from 'solid-js'
import { canUseDOM, isFunction } from '@ew-color-picker/utils'

export interface HotkeyOptions {
  /** 监听目标，默认 document / Listen target, document by default */
  target?: HTMLElement | Document | (() => HTMLElement | Document | undefined)
  /** 是否生效，默认 true / Whether the hotkeys are active, defaults to true */
  enabled?: boolean | (() => boolean)
  /** 触发事件类型，默认 keydown / Event type, keydown by default */
  event?: 'keydown' | 'keyup'
  /** 命中时是否 preventDefault / Call preventDefault when matched */
  preventDefault?: boolean
  /** 事件目标在输入控件内时忽略，默认 true / Ignore events from editable targets, defaults to true */
  ignoreEditable?: boolean
}

interface ParsedHotkey {
  key: string
  ctrl: boolean
  alt: boolean
  shift: boolean
  meta: boolean
  /** mod 在 macOS 映射 meta，其余平台映射 ctrl / mod maps to meta on macOS and ctrl elsewhere */
  mod: boolean
}

const MODIFIER_ALIASES: Record<string, keyof Omit<ParsedHotkey, 'key'>> = {
  ctrl: 'ctrl',
  control: 'ctrl',
  alt: 'alt',
  option: 'alt',
  shift: 'shift',
  meta: 'meta',
  cmd: 'meta',
  command: 'meta',
  mod: 'mod',
}

const isMacPlatform = () => {
  if (!canUseDOM()) return false
  const source = `${navigator.platform ?? ''} ${navigator.userAgent ?? ''}`
  return /mac|iphone|ipad|ipod/i.test(source)
}

/** 键名归一：小写，空格写 space / Normalize key names to lowercase, space becomes "space" */
const normalizeKey = (key: string) => {
  const value = key.trim().toLowerCase()
  return value === ' ' ? 'space' : value
}

const parseHotkey = (raw: string): ParsedHotkey => {
  const parsed: ParsedHotkey = {
    key: '',
    ctrl: false,
    alt: false,
    shift: false,
    meta: false,
    mod: false,
  }
  for (const part of raw.split('+')) {
    const token = part.trim().toLowerCase()
    if (!token) continue
    const modifier = MODIFIER_ALIASES[token]
    if (modifier) parsed[modifier] = true
    else parsed.key = normalizeKey(token)
  }
  return parsed
}

const isEditableTarget = (target: EventTarget | null) => {
  const element = target as HTMLElement | null
  if (!element || typeof element.tagName !== 'string') return false
  const tag = element.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  return element.isContentEditable === true
}

const matches = (parsed: ParsedHotkey, event: KeyboardEvent) => {
  const mac = isMacPlatform()
  const ctrl = parsed.ctrl || (parsed.mod && !mac)
  const meta = parsed.meta || (parsed.mod && mac)
  if (event.ctrlKey !== ctrl) return false
  if (event.metaKey !== meta) return false
  if (event.altKey !== parsed.alt) return false
  if (event.shiftKey !== parsed.shift) return false
  return normalizeKey(event.key ?? '') === parsed.key
}

/**
 * 快捷键绑定：支持 'mod+k'、'shift+d'、'Escape' 这类组合，
 * map 的键为组合描述，值为命中回调；响应式 target / enabled 变化时重新绑定。
 * Hotkey binding: keys such as 'mod+k', 'shift+d' or 'Escape' map to handlers.
 * Reactive target / enabled rebind the listener, cleanup removes it.
 */
export function useHotkey(
  map: Record<string, () => void>,
  options: HotkeyOptions = {},
): void {
  const readEnabled = () =>
    isFunction(options.enabled) ? options.enabled() : (options.enabled ?? true)
  const ignoreEditable = () => options.ignoreEditable ?? true

  createEffect(() => {
    if (!canUseDOM() || !readEnabled()) return
    const target = isFunction(options.target) ? options.target() : options.target ?? document
    if (!target) return
    const type = options.event ?? 'keydown'

    const onEvent = (event: Event) => {
      const keyboard = event as KeyboardEvent
      if (!readEnabled()) return
      if (ignoreEditable() && isEditableTarget(keyboard.target)) return
      for (const [raw, handler] of Object.entries(map)) {
        if (!matches(parseHotkey(raw), keyboard)) continue
        if (options.preventDefault) keyboard.preventDefault()
        handler()
        return
      }
    }

    target.addEventListener(type, onEvent)
    onCleanup(() => target.removeEventListener(type, onEvent))
  })
}