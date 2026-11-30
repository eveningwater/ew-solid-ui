import { createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { cn } from './utils/cn'

export interface TypewriterProps {
  /** 轮播的词组 */
  words: string[]
  /** 打字间隔（毫秒），默认 90 */
  typingSpeed?: number
  /** 删除间隔（毫秒），默认 45 */
  deletingSpeed?: number
  /** 打完一个词后的停留时间（毫秒），默认 1400 */
  pause?: number
  /** 是否循环，默认 true */
  loop?: boolean
  /** 显示光标，默认 true */
  cursor?: boolean
  class?: string
}

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** 打字机：逐字打出、停留、删除，再切下一个词 */
export function Typewriter(props: TypewriterProps) {
  const [local] = splitProps(props, [
    'words',
    'typingSpeed',
    'deletingSpeed',
    'pause',
    'loop',
    'cursor',
    'class',
  ])

  const [text, setText] = createSignal(local.words[0] ?? '')

  onMount(() => {
    const words = local.words
    if (!words.length || prefersReducedMotion()) return

    setText('')
    let index = 0
    let deleting = false
    let timer = 0
    let stopped = false

    const step = () => {
      if (stopped) return
      const word = words[index] ?? ''
      const length = text().length

      if (!deleting) {
        setText(word.slice(0, length + 1))
        if (length + 1 >= word.length) {
          if (!local.loop && index === words.length - 1) return
          deleting = true
          timer = window.setTimeout(step, local.pause ?? 1400)
        } else {
          timer = window.setTimeout(step, local.typingSpeed ?? 90)
        }
        return
      }

      setText(word.slice(0, Math.max(length - 1, 0)))
      if (length - 1 <= 0) {
        deleting = false
        index = (index + 1) % words.length
        timer = window.setTimeout(step, 260)
      } else {
        timer = window.setTimeout(step, local.deletingSpeed ?? 45)
      }
    }

    timer = window.setTimeout(step, 280)
    onCleanup(() => {
      stopped = true
      window.clearTimeout(timer)
    })
  })

  return (
    <span class={cn('ew-typewriter', local.class)}>
      <span class="ew-typewriter__text">{text()}</span>
      {local.cursor !== false && <span class="ew-typewriter__cursor" aria-hidden="true" />}
    </span>
  )
}
