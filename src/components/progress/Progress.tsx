import { Show, splitProps } from 'solid-js'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'

export type ProgressStatus = 'normal' | 'active' | 'success' | 'error'

export interface ProgressProps {
  /** 0-100 */
  percent: number
  type?: 'line' | 'circle'
  status?: ProgressStatus
  size?: 'sm' | 'md' | 'lg'
  showInfo?: boolean
  /** 自定义文案 / Custom label */
  format?: (percent: number) => string
  class?: string
}

/** 进度条：线性 / 环形，状态色走令牌 / Progress bar: line or circle, with status colors taken from tokens */
export function Progress(props: ProgressProps) {
  const [local] = splitProps(props, ['percent', 'type', 'status', 'size', 'showInfo', 'format', 'class'])
  const percent = () => Math.min(100, Math.max(0, local.percent))
  const label = () => local.format?.(percent()) ?? `${Math.round(percent())}%`

  return (
    <div
      class={cn(
        'ew-progress',
        `ew-progress--${local.type ?? 'line'}`,
        local.status && local.status !== 'normal' && `ew-progress--${local.status}`,
        local.size && local.size !== 'md' && `ew-progress--${local.size}`,
        local.class,
      )}
      role="progressbar"
      aria-valuenow={percent()}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <Show
        when={local.type === 'circle'}
        fallback={
          <div class="ew-progress__line">
            <div class="ew-progress__track">
              <div class="ew-progress__fill" style={{ width: `${percent()}%` }} />
            </div>
            <Show when={local.showInfo !== false}>
              <span class="ew-progress__info">{label()}</span>
            </Show>
          </div>
        }
      >
        <div class="ew-progress__circle">
          {/* 环形进度是 progress-ring 图标：轨道与填充两条弧，填充量通过 CSS 变量传入 / The circle uses the progress-ring icon: track and fill arcs, with the fill amount passed through a CSS variable */}
          <Icon
            name="progress-ring"
            viewBox="0 0 100 100"
            class="ew-progress__ring"
            style={{ '--ew-progress-value': `${percent()}` }}
          />
          <Show when={local.showInfo !== false}>
            <span class="ew-progress__circle-info">{label()}</span>
          </Show>
        </div>
      </Show>
    </div>
  )
}
