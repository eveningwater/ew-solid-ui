import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, untrack, type JSX } from 'solid-js'
import { cn } from './utils/cn'

/** render 收到的状态；三个 accessor 读取时才订阅，cursor 交给调用方摆放 / Accessors plus a cursor node to place */
export interface TypewriterRenderState {
  value: () => string
  typing: () => boolean
  progress: () => number
  /** 光标节点；`cursor={false}` 时渲染为空 / The cursor node, empty when `cursor={false}` */
  cursor: JSX.Element
}

export interface TypewriterInstance {
  /** 从头或接着当前文本打出一段文字；完成 resolve(true)，被打断 resolve(false) */
  type: (text?: string) => Promise<boolean>
  /** 暂停，进行中的 Promise resolve(false) */
  pause: () => void
  /** 继续，返回本次续打完成的 Promise */
  resume: () => Promise<boolean>
  /** 立即显示全文；传 text 时直接跳到这段全文，省掉先 type 再 skip 两步 */
  skip: (text?: string) => void
  /**
   * 外部写入文本（例如用户在样式编辑器里手改），同步 target 与 cursor，
   * 不触发 onChar / onComplete
   */
  setValue: (text: string) => void
  /** 清空文本并 resolve(false) */
  reset: () => void
  readonly typing: boolean
  readonly progress: number
  /** 当前已显示的文本，供无法使用渲染形态的消费方读取 / The text currently shown */
  readonly value: string
}

export interface TypewriterProps {
  /** 轮播的词组；提供时进入轮播模式 / Carousel words; enables the carousel mode */
  words?: string[]
  /**
   * 单段文本；变化时从当前进度继续追加，不匹配则重打，进入受控模式
   * Single-run text; changes continue from the current progress, restarting when the target
   * no longer starts with the shown text, enabling the controlled mode
   */
  text?: string
  /** 单段模式的字符间隔（毫秒），默认 30 / Character interval in the single-run mode, defaults to 30 */
  interval?: number
  /** 轮播模式的打字间隔（毫秒），默认 90 / Typing interval of the carousel mode, defaults to 90 */
  typingSpeed?: number
  /** 轮播模式的删除间隔（毫秒），默认 45 / Deleting interval of the carousel mode, defaults to 45 */
  deletingSpeed?: number
  /** 轮播模式的停留时间（毫秒），默认 1400 / Pause after a word in the carousel mode, defaults to 1400 */
  pause?: number
  /** 轮播模式是否循环，默认 true / Whether the carousel loops, defaults to true */
  loop?: boolean
  /** 显示光标，默认 true / Shows the cursor, defaults to true */
  cursor?: boolean
  /** text 变化时自动开打，默认 true / Automatically types when text changes, defaults to true */
  autoStart?: boolean
  /** 每打出一个字符回调 / Fires for every emitted character */
  onChar?: (char: string, index: number) => void
  /** 打完目标文本回调 / Fires when the target text is fully shown */
  onComplete?: () => void
  /**
   * 自定义展示：整个 `.ew-typewriter__text` 元素被替换掉，光标也通过 state.cursor 交给调用方摆放
   * Replaces the whole `.ew-typewriter__text` element (e.g. with a syntax highlighter); the cursor
   * is handed over as `state.cursor` so the renderer decides where it goes
   */
  render?: (state: TypewriterRenderState) => JSX.Element
  /** 拿到命令式实例：type / pause / resume / skip / setValue / reset / value */
  ref?: (instance: TypewriterInstance) => void
  class?: string
}

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 打字机：轮播模式逐字打出、停留、删除并切换下一个词；受控模式打出单段文本并支持
 * 暂停、继续、跳过与重置。两种模式共享同一个实例 API。
 * Typewriter: the carousel mode types, pauses, deletes and moves to the next word, while the
 * controlled mode types a single text and supports pause, resume, skip and reset. Both modes
 * share the same instance API.
 */
export function Typewriter(props: TypewriterProps) {
  const [local] = splitProps(props, [
    'words',
    'text',
    'interval',
    'typingSpeed',
    'deletingSpeed',
    'pause',
    'loop',
    'cursor',
    'autoStart',
    'onChar',
    'onComplete',
    'render',
    'ref',
    'class',
  ])

  const carousel = () => (local.words?.length ?? 0) > 0

  const [phrase, setPhrase] = createSignal(local.words?.[0] ?? '')
  const [text, setText] = createSignal('')
  const [typing, setTyping] = createSignal(false)
  const [progress, setProgress] = createSignal(0)

  let timer: ReturnType<typeof setTimeout> | undefined
  let target = ''
  let cursor = 0
  let resolvePending: ((completed: boolean) => void) | undefined
  let mounted = false

  const clearTimer = () => {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
  }

  const settle = (completed: boolean) => {
    const resolve = resolvePending
    resolvePending = undefined
    setTyping(false)
    resolve?.(completed)
  }

  const complete = () => {
    setProgress(1)
    settle(true)
    local.onComplete?.()
  }

  const tick = () => {
    timer = undefined
    if (!typing()) return
    if (cursor >= target.length) {
      complete()
      return
    }

    const next = cursor + 1
    cursor = next
    setText(target.slice(0, next))
    setProgress(target.length ? next / target.length : 1)
    local.onChar?.(target[next - 1], next - 1)

    if (next >= target.length) {
      complete()
      return
    }
    timer = setTimeout(tick, local.interval ?? 30)
  }

  const cancelPending = () => {
    const resolve = resolvePending
    resolvePending = undefined
    resolve?.(false)
  }

  const start = (value: string) => {
    clearTimer()
    target = value
    if (!value) {
      cursor = 0
      setText('')
      setProgress(0)
      setTyping(false)
      settle(true)
      return
    }

    // 减弱动效时一次写入，仍触发完成回调 / With reduced motion the text lands at once and still completes
    if (prefersReducedMotion()) {
      cursor = value.length
      setText(value)
      setTyping(false)
      complete()
      return
    }

    // 新目标以当前文本开头则续打，否则从头开始 / Continue when the target extends the shown text
    const shown = text()
    cursor = value.startsWith(shown) ? shown.length : 0
    setText(value.slice(0, cursor))
    setProgress(value.length ? cursor / value.length : 0)
    setTyping(true)
    timer = setTimeout(tick, local.interval ?? 30)
  }

  const instance: TypewriterInstance = {
    type: value => {
      cancelPending()
      return new Promise<boolean>(resolve => {
        resolvePending = resolve
        start(value ?? (target || local.text || ''))
      })
    },
    pause: () => {
      if (!typing()) return
      clearTimer()
      settle(false)
    },
    resume: () => {
      if (typing() || !target || cursor >= target.length) return Promise.resolve(false)
      return new Promise<boolean>(resolve => {
        resolvePending = resolve
        setTyping(true)
        timer = setTimeout(tick, local.interval ?? 30)
      })
    },
    skip: (value?: string) => {
      // 传了 text 就直接以它为全文，不用先 type 再 skip / With text, that string becomes the full text
      if (value !== undefined) target = value
      if (!target) return
      clearTimer()
      cursor = target.length
      setText(target)
      setProgress(1)
      settle(true)
      local.onComplete?.()
    },
    setValue: value => {
      // 外部写入：同步 target 与 cursor，不触发字符与完成回调 / External write: sync target and cursor silently
      clearTimer()
      cancelPending()
      target = value
      cursor = value.length
      setText(value)
      setProgress(value.length ? 1 : 0)
      setTyping(false)
    },
    reset: () => {
      clearTimer()
      target = ''
      cursor = 0
      setText('')
      setProgress(0)
      settle(false)
    },
    get typing() {
      return typing()
    },
    get progress() {
      return progress()
    },
    get value() {
      return carousel() ? phrase() : text()
    },
  }

  /** 轮播模式：逐字打出、停留、删除，再切下一个词 / Carousel: type, pause, delete, then switch word */
  const runCarousel = () => {
    const words = local.words ?? []
    if (!words.length || prefersReducedMotion()) return

    setPhrase('')
    let index = 0
    let deleting = false
    let stopped = false

    const step = () => {
      if (stopped) return
      const word = words[index] ?? ''
      const length = phrase().length

      if (!deleting) {
        setPhrase(word.slice(0, length + 1))
        if (length + 1 >= word.length) {
          if (!local.loop && index === words.length - 1) return
          deleting = true
          timer = setTimeout(step, local.pause ?? 1400)
        } else {
          timer = setTimeout(step, local.typingSpeed ?? 90)
        }
        return
      }

      setPhrase(word.slice(0, Math.max(length - 1, 0)))
      if (length - 1 <= 0) {
        deleting = false
        index = (index + 1) % words.length
        timer = setTimeout(step, 260)
      } else {
        timer = setTimeout(step, local.deletingSpeed ?? 45)
      }
    }

    timer = setTimeout(step, 280)
    onCleanup(() => {
      stopped = true
      clearTimer()
    })
  }

  onMount(() => {
    mounted = true
    local.ref?.(instance)
    if (carousel()) runCarousel()
  })

  // 受控模式：text 变化后接着当前进度打 / Controlled mode: type from the current progress when text changes
  createEffect(() => {
    const value = local.text
    if (!mounted || carousel() || value === undefined || local.autoStart === false) return
    untrack(() => start(value))
  })

  onCleanup(() => {
    clearTimer()
    settle(false)
  })

  const shownText = () => (carousel() ? phrase() : text())

  /** 光标节点：默认模式自动接在末尾，render 模式交给调用方摆放 / Auto-placed by default, positioned by render */
  const cursorNode = () => (
    <Show when={local.cursor !== false}>
      <span class="ew-typewriter__cursor" aria-hidden="true" />
    </Show>
  )

  return (
    <span class={cn('ew-typewriter', local.class)}>
      {local.render ? (
        local.render({ value: shownText, typing, progress, cursor: cursorNode() })
      ) : (
        <>
          <span class="ew-typewriter__text">{shownText()}</span>
          {cursorNode()}
        </>
      )}
    </span>
  )
}