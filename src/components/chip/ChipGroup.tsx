import { For, Show, splitProps } from 'solid-js'
import { Button } from '../button'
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
  /** 允许空选中（点击已选中项会取消选中） / Allow an empty selection (clicking the selected option clears it) */
  allowEmpty?: boolean
  class?: string
}

/**
 * 语义化 Chip / Tab 切换组（受控）：
 * 支持 count 角标、disabled、可取消选中、两种尺寸。
 * Semantic chip / tab switch group (controlled): supports count badges,
 * disabled options, clearable selection and two sizes.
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
          // Chip 是带计数徽标的轻量标签，plain 变体只提供按钮语义与基础交互底座 / A chip is a lightweight tag with a count badge; the plain variant only supplies button semantics and the base interaction layer
          <Button
            variant="plain"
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
          </Button>
        )}
      </For>
    </div>
  )
}
