import { Show, splitProps, type JSX } from 'solid-js'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import {
  useReadAloud,
  type ReadAloudAdapter,
  type UseReadAloudReturn,
} from '../../headless/useReadAloud'
import { Button } from '../button'
import { Icon } from '../icon'

export interface ReadAloudProps {
  /** 朗读文本，支持访问器 / Text to read; accessors supported */
  text: string | (() => string)
  /** 后端 TTS 适配器；不传则使用浏览器内置 Web Speech / Backend TTS adapter; falls back to Web Speech */
  adapter?: ReadAloudAdapter
  /** 空闲态按钮文案，默认「朗读」 / Idle label, defaults to "Read aloud" */
  label?: string
  rate?: number
  pitch?: number
  volume?: number
  voice?: string | SpeechSynthesisVoice
  lang?: string
  /** 是否显示进度条，默认 true / Show the progress bar, defaults to true */
  progress?: boolean
  /** 紧凑模式：只显示图标 / Compact mode: icons only */
  compact?: boolean
  /** 播放时显示停止按钮，默认 true / Show the stop button while playing, defaults to true */
  stoppable?: boolean
  /** 完全自定义 UI，参数为 useReadAloud 的返回值 / Fully custom UI; receives the useReadAloud result */
  children?: (api: UseReadAloudReturn) => JSX.Element
  onEnd?: () => void
  onError?: (error: Error) => void
  class?: string
}

/**
 * 默认朗读控件：基于 useReadAloud，内置「朗读 / 暂停 / 继续 / 停止 + 进度」。
 * UI 不适合时可以传 children 完全接管，也可以直接使用 useReadAloud 自建。
 * Default read-aloud control built on useReadAloud with read / pause / resume / stop
 * and progress. Pass children to take over the UI entirely, or use useReadAloud directly.
 */
export function ReadAloud(props: ReadAloudProps) {
  const [local] = splitProps(props, [
    'text',
    'adapter',
    'label',
    'rate',
    'pitch',
    'volume',
    'voice',
    'lang',
    'progress',
    'compact',
    'stoppable',
    'children',
    'onEnd',
    'onError',
    'class',
  ])
  const t = useLocale()
  const api = useReadAloud({
    text: local.text,
    adapter: local.adapter,
    rate: local.rate,
    pitch: local.pitch,
    volume: local.volume,
    voice: local.voice,
    lang: local.lang,
    onEnd: () => local.onEnd?.(),
    onError: error => local.onError?.(error),
  })

  const active = () => api.state() === 'playing' || api.state() === 'paused'
  const readLabel = () => local.label ?? t.readAloud.read
  const unavailable = () => (!api.supported ? t.readAloud.unsupported : undefined)

  const defaultUI = () => (
    <>
      <Show
        when={active()}
        fallback={
          <Button
            variant="plain"
            class="ew-read-aloud__button"
            disabled={api.state() === 'loading' || !api.supported}
            aria-label={readLabel()}
            onClick={() => void api.speak()}
          >
            <Icon name="volume" size={14} class="ew-read-aloud__icon" />
            <span class="ew-read-aloud__text">
              {api.state() === 'loading' ? t.readAloud.loading : readLabel()}
            </span>
          </Button>
        }
      >
        <Button
          variant="plain"
          class="ew-read-aloud__button"
          aria-label={api.state() === 'paused' ? t.readAloud.resume : t.readAloud.pause}
          onClick={() => api.toggle()}
        >
          <Icon name={api.state() === 'paused' ? 'play' : 'pause'} size={14} />
          <span class="ew-read-aloud__text">
            {api.state() === 'paused' ? t.readAloud.resume : t.readAloud.pause}
          </span>
        </Button>
        <Show when={local.stoppable !== false}>
          <Button
            variant="plain"
            class="ew-read-aloud__button"
            aria-label={t.readAloud.stop}
            onClick={api.stop}
          >
            <Icon name="stop" size={14} />
            <span class="ew-read-aloud__text">{t.readAloud.stop}</span>
          </Button>
        </Show>
      </Show>
      <Show when={local.progress !== false && active()}>
        <span class="ew-read-aloud__progress" aria-hidden="true">
          <span
            class="ew-read-aloud__bar"
            style={{ width: `${Math.round(api.progress() * 100)}%` }}
          />
        </span>
      </Show>
    </>
  )

  return (
    <span
      class={cn('ew-read-aloud', local.compact && 'ew-read-aloud--compact', local.class)}
      role="group"
      aria-label={readLabel()}
      data-state={api.state()}
      title={api.error() ?? unavailable()}
    >
      {local.children ? local.children(api) : defaultUI()}
    </span>
  )
}