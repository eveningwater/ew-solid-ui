import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface TreeNode {
  key: string
  title: JSX.Element | string
  children?: TreeNode[]
  disabled?: boolean
  icon?: JSX.Element
}

export interface TreeProps {
  data: TreeNode[]
  /** 受控选中（单选语义，数组便于扩展） / Controlled selection (single-select semantics in an array for extensibility) */
  selectedKeys?: string[]
  defaultSelectedKeys?: string[]
  defaultExpandedKeys?: string[]
  checkable?: boolean
  checkedKeys?: string[]
  onSelect?: (keys: string[]) => void
  onCheck?: (keys: string[]) => void
  class?: string
}

const subtreeKeys = (node: TreeNode): string[] => [
  node.key,
  ...(node.children ?? []).flatMap(child => subtreeKeys(child)),
]

/** 树形控件：展开 / 选中 / 复选（父子联动 + 半选） / Tree: expand, select and check (parent-child linkage plus indeterminate state) */
export function Tree(props: TreeProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'data',
    'selectedKeys',
    'defaultSelectedKeys',
    'defaultExpandedKeys',
    'checkable',
    'checkedKeys',
    'onSelect',
    'onCheck',
    'class',
  ])

  const [expandedInner, setExpandedInner] = createSignal<string[]>(local.defaultExpandedKeys ?? [])
  const [selectedInner, setSelectedInner] = createSignal<string[]>(local.defaultSelectedKeys ?? [])
  const [checkedInner, setCheckedInner] = createSignal<string[]>([])

  const expanded = () => expandedInner()
  const selected = () => local.selectedKeys ?? selectedInner()
  const checked = () => local.checkedKeys ?? checkedInner()

  const parents = createMemo(() => {
    const map = new Map<string, string | undefined>()
    const walk = (nodes: TreeNode[], parent?: string) => {
      for (const node of nodes) {
        map.set(node.key, parent)
        if (node.children) walk(node.children, node.key)
      }
    }
    walk(local.data)
    return map
  })

  const nodeByKey = createMemo(() => {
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

  const toggleExpand = (key: string) => {
    setExpandedInner(prev => (prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]))
  }

  const select = (node: TreeNode) => {
    if (node.disabled) return
    const next = selected().includes(node.key) ? [] : [node.key]
    setSelectedInner(next)
    local.onSelect?.(next)
  }

  const setChecked = (next: string[]) => {
    setCheckedInner(next)
    local.onCheck?.(next)
  }

  const toggleCheck = (node: TreeNode, next: boolean) => {
    const keys = new Set(checked())
    const subtree = subtreeKeys(node)
    if (next) subtree.forEach(key => keys.add(key))
    else subtree.forEach(key => keys.delete(key))

    // 祖先节点：子树全部选中则选中，否则取消 / Ancestors: check a parent when its whole subtree is checked, otherwise uncheck it
    let parent = parents().get(node.key)
    while (parent) {
      const parentNode = nodeByKey().get(parent)
      if (parentNode) {
        const allChecked = subtreeKeys(parentNode)
          .filter(key => key !== parentNode.key)
          .every(key => keys.has(key))
        if (allChecked) keys.add(parentNode.key)
        else keys.delete(parentNode.key)
      }
      parent = parents().get(parent)
    }
    setChecked([...keys])
  }

  const isIndeterminate = (node: TreeNode) => {
    if (checked().includes(node.key)) return false
    return subtreeKeys(node)
      .filter(key => key !== node.key)
      .some(key => checked().includes(key))
  }

  const renderNodes = (nodes: TreeNode[], depth: number) => (
    <ul class="ew-tree__list" role="group">
      <For each={nodes}>
        {node => {
          const open = () => expanded().includes(node.key)
          return (
            <li
              class="ew-tree__node"
              role="treeitem"
              aria-expanded={node.children?.length ? open() : undefined}
              aria-selected={selected().includes(node.key)}
            >
              <div
                class="ew-tree__row"
                classList={{
                  'ew-tree__row--selected': selected().includes(node.key),
                  'ew-tree__row--disabled': node.disabled,
                }}
                style={{ 'padding-left': `${depth * 18 + 4}px` }}
                tabindex={0}
                onClick={() => select(node)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    select(node)
                  } else if (event.key === 'ArrowRight' && node.children?.length && !open()) {
                    toggleExpand(node.key)
                  } else if (event.key === 'ArrowLeft' && node.children?.length && open()) {
                    toggleExpand(node.key)
                  }
                }}
              >
                <Show
                  when={node.children?.length}
                  fallback={<span class="ew-tree__switcher-placeholder" />}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    class={cn('ew-tree__switcher', open() && 'ew-tree__switcher--open')}
                    aria-label={open() ? 'collapse' : 'expand'}
                    tabindex={-1}
                    onClick={event => {
                      event.stopPropagation()
                      toggleExpand(node.key)
                    }}
                  >
                    <Icon name="chevron-right" size="xs" />
                  </Button>
                </Show>
                <Show when={local.checkable}>
                  <Checkbox
                    checked={checked().includes(node.key)}
                    indeterminate={isIndeterminate(node)}
                    disabled={node.disabled}
                    ariaLabel={String(node.title)}
                    onChange={next => toggleCheck(node, next)}
                  />
                </Show>
                <Show when={node.icon}>
                  <span class="ew-tree__icon">{node.icon}</span>
                </Show>
                <span class="ew-tree__title">{node.title}</span>
              </div>
              <Show when={node.children?.length && open()}>
                {renderNodes(node.children ?? [], depth + 1)}
              </Show>
            </li>
          )
        }}
      </For>
    </ul>
  )

  return (
    <div class={cn('ew-tree', local.class)} role="tree">
      <Show when={local.data.length > 0} fallback={<div class="ew-tree__empty">{t.tree.empty}</div>}>
        {renderNodes(local.data, 0)}
      </Show>
    </div>
  )
}
