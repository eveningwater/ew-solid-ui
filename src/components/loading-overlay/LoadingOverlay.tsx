import { Show, splitProps, type JSX } from 'solid-js'
import { Spin } from '../spin'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface LoadingOverlayProps {
  /** 是否展示遮罩，默认 true；false 时淡出并禁用交互 / Whether the overlay shows, defaults to true; false fades it out and blocks no interaction */
  visible?: boolean
  /** 0-100 的确定进度；不传为不确定进度 / Determinate progress from 0 to 100; omit for indeterminate progress */
  progress?: number
  /** 文案，默认取 locale.loadingOverlay.label / Label text, defaulting to locale.loadingOverlay.label */
  label?: string
  class?: string
  /** 可选附加内容（如骨架） / Optional extra content such as a skeleton */
  children?: JSX.Element
}

/** 把进度收敛到 0-100 / Clamp the progress into 0-100 */
const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

/**
 * 加载遮罩：绝对定位覆盖父容器，居中叠加 Spin、文案与进度条。
 * Loading overlay: absolutely covers the parent, stacking Spin, label and a progress bar in the center.
 * visible 为 false 时保留 DOM 只做淡出，避免重新挂载带来的闪烁。
 * When visible is false the DOM stays mounted and merely fades out, avoiding remount flicker.
 */
export function LoadingOverlay(props: LoadingOverlayProps) {
  const [local] = splitProps(props, ['visible', 'progress', 'label', 'class', 'children'])
  const t = useLocale()
  const visible = () => local.visible !== false
  const percent = () => (local.progress === undefined ? undefined : clampPercent(local.progress))
  const label = () => local.label ?? t.loadingOverlay.label

  return (
    <div
      class={cn(
        'ew-loading-overlay',
        !visible() && 'ew-loading-overlay--hidden',
        local.class,
      )}
      role="status"
      aria-live="polite"
    >
      <div class="ew-loading-overlay__content">
        <Spin size="lg" />
        <span class="ew-loading-overlay__label">{label()}</span>
        <div
          class="ew-loading-overlay__progress"
          classList={{ 'ew-loading-overlay__progress--indeterminate': percent() === undefined }}
          role="progressbar"
          aria-label={label()}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent()}
        >
          <span
            class="ew-loading-overlay__bar"
            style={percent() === undefined ? undefined : { width: `${percent()}%` }}
          />
        </div>
        <Show when={percent() !== undefined}>
          <span class="ew-loading-overlay__percent">{percent()}%</span>
        </Show>
        {local.children}
      </div>
    </div>
  )
}