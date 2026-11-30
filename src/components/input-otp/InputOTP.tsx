import { For, createMemo, onMount, splitProps } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { clamp } from '../../utils/number'

export interface InputOTPProps {
  value: string
  onChange?: (value: string) => void
  /** 位数，默认 6 */
  length?: number
  /** 只允许数字，默认 true */
  numeric?: boolean
  /** 密文展示 */
  mask?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  autoFocus?: boolean
  /** 校验失败等异常态 */
  invalid?: boolean
  class?: string
  onComplete?: (value: string) => void
}

/**
 * 验证码输入：每位一个原生 input（每格需要独立聚焦、方向键与粘贴分发，
 * 外层 Field 会引入多余 label / 焦点环，因此这里直接用原生 input + 统一类名）。
 */
export function InputOTP(props: InputOTPProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'length',
    'numeric',
    'mask',
    'disabled',
    'size',
    'autoFocus',
    'invalid',
    'class',
    'onComplete',
  ])

  const total = () => local.length ?? 6
  const numeric = () => local.numeric !== false
  const chars = createMemo(() =>
    Array.from({ length: total() }, (_, index) => local.value[index] ?? ''),
  )
  const cells: (HTMLInputElement | undefined)[] = []

  const commit = (next: string) => {
    const value = next.slice(0, total())
    local.onChange?.(value)
    if (value.length === total()) local.onComplete?.(value)
  }

  const focusCell = (index: number) => {
    const target = clamp(index, 0, total() - 1)
    const el = cells[target]
    el?.focus()
    el?.select()
  }

  const sanitize = (raw: string) => {
    const text = numeric() ? raw.replace(/\D/g, '') : raw
    return text.slice(-1)
  }

  const write = (index: number, char: string) => {
    const next = chars().slice()
    next[index] = char
    commit(next.join(''))
  }

  const onInput = (event: InputEvent, index: number) => {
    const el = event.currentTarget as HTMLInputElement
    const char = sanitize(el.value)
    if (!char) {
      el.value = chars()[index] ?? ''
      return
    }
    write(index, char)
    if (index < total() - 1) focusCell(index + 1)
  }

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (chars()[index]) {
        write(index, '')
        return
      }
      if (index > 0) {
        write(index - 1, '')
        focusCell(index - 1)
      }
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusCell(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusCell(index + 1)
    } else if (event.key === 'Delete') {
      event.preventDefault()
      write(index, '')
    }
  }

  const onPaste = (event: ClipboardEvent, index: number) => {
    const raw = event.clipboardData?.getData('text') ?? ''
    const text = (numeric() ? raw.replace(/\D/g, '') : raw).slice(0, total() - index)
    if (!text) return
    event.preventDefault()
    const next = chars().slice()
    for (let offset = 0; offset < text.length; offset += 1) {
      next[index + offset] = text[offset]
    }
    commit(next.join(''))
    focusCell(index + text.length)
  }

  onMount(() => {
    if (!local.autoFocus) return
    const empty = chars().findIndex(char => !char)
    focusCell(empty < 0 ? 0 : empty)
  })

  return (
    <div
      class={cn(
        'ew-otp',
        `ew-otp--${local.size ?? 'md'}`,
        local.disabled && 'ew-otp--disabled',
        local.invalid && 'ew-otp--invalid',
        local.class,
      )}
    >
      <For each={chars()}>
        {(char, index) => (
          <input
            ref={el => {
              cells[index()] = el
            }}
            class="ew-otp__cell"
            classList={{ 'ew-otp__cell--filled': !!char }}
            type={local.mask ? 'password' : 'text'}
            inputmode={numeric() ? 'numeric' : 'text'}
            autocomplete="one-time-code"
            maxlength={1}
            value={char}
            disabled={local.disabled}
            aria-label={t.otp.label(index() + 1, total())}
            aria-invalid={local.invalid ? 'true' : undefined}
            onInput={event => onInput(event, index())}
            onKeyDown={event => onKeyDown(event, index())}
            onPaste={event => onPaste(event, index())}
            onFocus={event => (event.currentTarget as HTMLInputElement).select()}
          />
        )}
      </For>
    </div>
  )
}
