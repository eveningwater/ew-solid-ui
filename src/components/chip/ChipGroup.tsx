import { For, Show, splitProps } from 'solid-js'
import { cn } from '../../utils/cn'

export interface ChipOption {
  value: string
  label: string
  count?: number | string
  disabled?: boolean
}

export interface ChipGroupProps {
  options: ChipOption[]
  value: string
  onChange: (value: string) => void
  size?: 'sm' | 'md'
  /** 允许空选中（点击已选中项会取消选中） */
  allowEmpty?: boolean
  class?: string
}

/**
 * 语义化 Chip / Tab 切换组（受控）：
 * 支持 count 角标、disabled、可取消选中、两种尺寸。
 */
export function ChipGroup(props: ChipGroupProps) {
  const [local] = splitProps(props, ['options', 'value', 'onChange', 'size', 'allowEmpty', 'class'])

  const handleClick = (value: string, disabled?: boolean) => {
    if (disabled) return
    if (local.allowEmpty && local.value === value) {
      local.onChange('')
      return
    }
    local.onChange(value)
  }

  return (
    <div
      class={cn('ew-chip-group', local.size === 'sm' && 'ew-chip-group--sm', local.class)}
      role="tablist"
    >
      <For each={local.options}>
        {option => (
          // Chip 需要 role=tab、计数徽标与轻量渲染，语义与 Button 变体不同，保留原生 button
          <button
            type="button"
            class={cn('ew-chip', local.value === option.value && 'ew-chip--active')}
            role="tab"
            aria-selected={local.value === option.value}
            disabled={option.disabled}
            onClick={() => handleClick(option.value, option.disabled)}
          >
            {option.label}
            <Show when={option.count !== undefined}>
              <span class="ew-chip__count">{option.count}</span>
            </Show>
          </button>
        )}
      </For>
    </div>
  )
}
