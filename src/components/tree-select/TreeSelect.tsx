import { Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { Tree, type TreeNode } from '../tree'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface TreeSelectProps {
  data: TreeNode[]
  /** 受控选中 key（单选数组，checkable 时为多选） / Controlled selected keys (single value in an array, multiple when checkable) */
  value?: string[]
  onChange?: (keys: string[]) => void
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  /** 复选模式：面板内多选并直接回写 / Check mode: multi-select inside the panel, written back immediately */
  checkable?: boolean
  defaultExpandedKeys?: string[]
  class?: string
}

/** 树选择：触发器 + 下拉树，单选选中即关闭，复选实时回写 / Tree select: trigger plus dropdown tree; a single pick closes the panel, checking writes back live */
export function TreeSelect(props: TreeSelectProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'data',
    'value',
    'onChange',
    'placeholder',
    'disabled',
    'clearable',
    'checkable',
    'defaultExpandedKeys',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
  const [inner, setInner] = createSignal<string[]>([])

  const value = () => local.value ?? inner()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转 / Flips up when the panel would run past the viewport bottom
  const { setRootEl, dropUp } = useDropUp(open, '.ew-tree-select__panel', () => 'start')

  const nodeMap = createMemo(() => {
    const map = new Map<string, TreeNode>()
    const walk = (nodes: TreeNode[]) => {
      for (const node of nodes) {
        map.set(node.key, node)
        if (node.children) walk(node.children)
      }
    }
    walk(local.data)
    return map
  })

  const labels = () =>
    value()
      .map(key => nodeMap().get(key)?.title)
      .filter((label): label is JSX.Element | string => label !== undefined)

  const commit = (keys: string[]) => {
    setInner(keys)
    local.onChange?.(keys)
    if (!local.checkable) setOpen(false)
  }

  const clear = () => {
    setInner([])
    local.onChange?.([])
    setOpen(false)
  }

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-tree-select', local.class)}
    >
      <div class="ew-tree-select__field">
        {/* 触发器是输入框外观的复合控件，用 plain 变体接管外观，语义与禁用行为交给 Button / The trigger looks like an input but is a composite control: the plain variant owns the look, Button keeps the semantics and disabled behavior */}
        <Button
          variant="plain"
          class={cn('ew-tree-select__trigger', {
            'ew-tree-select__trigger--open': open(),
            'ew-tree-select__trigger--placeholder': value().length === 0,
            'ew-tree-select__trigger--clearable': !!local.clearable && value().length > 0,
          })}
          disabled={local.disabled}
          aria-haspopup="tree"
          aria-expanded={open()}
          onClick={() => !local.disabled && setOpen(!open())}
        >
          <span class="ew-tree-select__value">
            <Show when={value().length > 0} fallback={local.placeholder ?? t.treeSelect.placeholder}>
              {local.checkable
                ? `${t.treeSelect.selectedPrefix} ${value().length}`
                : labels().join(' / ')}
            </Show>
          </span>
          <Icon name="chevron-right" size="sm" class="ew-tree-select__arrow" />
        </Button>
        <Show when={local.clearable && value().length > 0}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-tree-select__clear"
            aria-label={t.treeSelect.clear}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          class="ew-tree-select__panel"
          classList={{ 'ew-tree-select__panel--top': dropUp() }}
          data-ew-popover
        >
          <Tree
            data={local.data}
            checkable={local.checkable}
            selectedKeys={local.checkable ? [] : value()}
            checkedKeys={local.checkable ? value() : undefined}
            defaultExpandedKeys={local.defaultExpandedKeys}
            onSelect={keys => {
              if (!local.checkable) commit(keys)
            }}
            onCheck={keys => {
              if (local.checkable) commit(keys)
            }}
          />
        </div>
      </Show>
    </div>
  )
}
