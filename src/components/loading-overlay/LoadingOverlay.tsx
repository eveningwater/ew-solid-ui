import { Show, splitProps, type JSX } from 'solid-js'
import { Spin } from '../spin'
import { Icon } from '../icon'
import { Button } from '../button'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export type LoadingOverlayVariant = 'overlay' | 'inline' | 'bar'

export interface LoadingOverlayProps {
  /**
   * 形态：overlay 覆盖父容器的遮罩（默认）、inline 内联的加载行（纸面 / 卡片里用）、
   * bar 只有一条进度条。
   * Variant: overlay covers the parent (default), inline renders a lightweight loading row
   * for paper-like surfaces, and bar renders only a progress bar.
   */
  variant?: LoadingOverlayVariant
  /** 是否绘制遮罩底色与模糊，默认 true；inline / bar 形态天然不带底色 / Whether to paint the backdrop and blur, defaults to true; inline and bar never have one */
  backdrop?: boolean
  /** 是否展示遮罩，默认 true；false 时淡出并禁用交互 / Whether the overlay shows, defaults to true; false fades it out and blocks no interaction */
  visible?: boolean
  /** 0-100 的确定进度；不传或 indeterminate 为 true 时为不确定进度 / Determinate progress from 0 to 100; omit it or set indeterminate for an indeterminate bar */
  progress?: number
  /** 强制不确定进度，忽略 progress / Force an indeterminate bar and ignore progress */
  indeterminate?: boolean
  /** 文案，默认取 locale.loadingOverlay.label / Label text, defaulting to locale.loadingOverlay.label */
  label?: string
  /** 失败态：隐藏加载指示与进度，改为错误文案与重试按钮 / Error state: replaces the indicator and progress with a message and a retry button */
  error?: boolean
  /** 失败文案，默认取 locale.loadingOverlay.error / Error text, defaulting to locale.loadingOverlay.error */
  errorLabel?: string
  /** 重试按钮文案，默认取 locale.loadingOverlay.retry / Retry button text, defaulting to locale.loadingOverlay.retry */
  retryLabel?: string
  /** 提供后失败态渲染重试按钮 / Renders a retry button in the error state when provided */
  onRetry?: () => void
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
  const [local] = splitProps(props, [
    'variant',
    'backdrop',
    'visible',
    'progress',
    'indeterminate',
    'label',
    'error',
    'errorLabel',
    'retryLabel',
    'onRetry',
    'class',
    'children',
  ])
  const t = useLocale()
  const variant = () => local.variant ?? 'overlay'
  const visible = () => local.visible !== false
  const percent = () =>
    local.indeterminate || local.progress === undefined ? undefined : clampPercent(local.progress)
  const label = () => local.label ?? t.loadingOverlay.label
  const errorLabel = () => local.errorLabel ?? t.loadingOverlay.error
  const retryLabel = () => local.retryLabel ?? t.loadingOverlay.retry
  // bar 形态只留进度条，文案进 aria-label / The bar variant keeps only the track and moves the text into aria-label
  const compact = () => variant() === 'bar'

  const progressBar = () => (
    <div
      class="ew-loading-overlay__progress"
      classList={{
        'ew-loading-overlay__progress--indeterminate': percent() === undefined,
      }}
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
  )

  return (
    <div
      class={cn(
        'ew-loading-overlay',
        `ew-loading-overlay--${variant()}`,
        local.backdrop === false && 'ew-loading-overlay--plain',
        local.error && 'ew-loading-overlay--error',
        !visible() && 'ew-loading-overlay--hidden',
        local.class,
      )}
      role={local.error ? 'alert' : 'status'}
      aria-live={local.error ? 'assertive' : 'polite'}
    >
      <div class="ew-loading-overlay__content">
        <Show
          when={local.error}
          fallback={
            <>
              <Show when={!compact()}>
                <Spin size={variant() === 'inline' ? 'sm' : 'lg'} />
                <span class="ew-loading-overlay__label">{label()}</span>
              </Show>
              {progressBar()}
              <Show when={!compact() && percent() !== undefined}>
                <span class="ew-loading-overlay__percent">{percent()}%</span>
              </Show>
            </>
          }
        >
          <Icon name="error" size={28} class="ew-loading-overlay__error-icon" />
          <span class="ew-loading-overlay__label">{errorLabel()}</span>
          <Show when={local.onRetry}>
            <Button variant="default" size="sm" onClick={() => local.onRetry?.()}>
              {retryLabel()}
            </Button>
          </Show>
        </Show>
        {local.children}
      </div>
    </div>
  )
}