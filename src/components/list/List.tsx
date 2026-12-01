import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { isString } from '@ew-color-picker/utils'
import { Empty } from '../empty'
import { Pagination } from '../pagination'
import { Skeleton } from '../skeleton'
import { createVirtualizer } from '../../headless/createVirtualizer'
import { cn } from '../../utils/cn'
import { devWarn } from '../../utils/logger'

export interface ListGrid {
  /** 列间距（px），默认 16 */
  gutter?: number
  /** 列数，默认 3 */
  column?: number
}

export interface ListVirtual {
  /** 滚动容器高度（px） */
  height: number
  /**
   * 单条高度（px）：行高一致传数字；
   * 行高不一致传 (index) => number，内部用前缀和定位窗口
   */
  itemHeight: number | ((index: number) => number)
  /** 窗口上下额外渲染的条数，默认 3 */
  overscan?: number
}

export interface ListPagination {
  /** 每页条数，默认 10 */
  pageSize?: number
  /** 受控当前页 */
  current?: number
  onChange?: (page: number, pageSize: number) => void
}

export interface ListProps<T> {
  dataSource?: T[]
  renderItem?: (item: T, index: number) => JSX.Element
  header?: JSX.Element | string
  footer?: JSX.Element | string
  bordered?: boolean
  /** 是否显示分隔线，默认 true */
  split?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** horizontal：操作在右侧；vertical：操作在内容下方 */
  itemLayout?: 'horizontal' | 'vertical'
  /** 栅格布局 */
  grid?: ListGrid
  loading?: boolean
  /** 空状态内容，默认内置 Empty */
  empty?: JSX.Element | string
  /** 底部分页，传 false 关闭 */
  pagination?: false | ListPagination
  /**
   * 固定行高虚拟滚动：只渲染窗口内的条目。
   * 与 children / grid / pagination 互斥，同时使用会被忽略并给出开发环境告警。
   */
  virtual?: ListVirtual
  class?: string
  /** 手动组合 ListItem 时使用，与 dataSource 二选一 */
  children?: JSX.Element
}

export interface ListItemProps {
  /** 操作组，渲染在条目右侧（vertical 布局时在内容下方） */
  actions?: JSX.Element[]
  /** 附加内容，固定在条目最右侧 */
  extra?: JSX.Element
  class?: string
  children?: JSX.Element
}

export interface ListItemMetaProps {
  avatar?: JSX.Element
  title?: JSX.Element | string
  description?: JSX.Element | string
  class?: string
}

/**
 * 列表条目：语义上用 li，套 Button/div 会破坏 ul > li 结构，因此保留原生标签。
 */
function ListItemRoot(props: ListItemProps) {
  const [local] = splitProps(props, ['actions', 'extra', 'class', 'children'])
  return (
    <li class={cn('ew-list__item', local.class)}>
      <div class="ew-list__main">{local.children}</div>
      <Show when={local.extra}>
        <div class="ew-list__extra">{local.extra}</div>
      </Show>
      <Show when={local.actions?.length}>
        <ul class="ew-list__actions">
          <For each={local.actions}>{action => <li class="ew-list__action">{action}</li>}</For>
        </ul>
      </Show>
    </li>
  )
}

/** 条目元信息：头像 + 标题 + 描述 */
function ListItemMetaRoot(props: ListItemMetaProps) {
  const [local] = splitProps(props, ['avatar', 'title', 'description', 'class'])
  return (
    <div class={cn('ew-list__meta', local.class)}>
      <Show when={local.avatar}>
        <div class="ew-list__avatar">{local.avatar}</div>
      </Show>
      <div class="ew-list__meta-content">
        <Show when={local.title}>
          <div class="ew-list__title">{local.title}</div>
        </Show>
        <Show when={local.description}>
          <div class="ew-list__description">{local.description}</div>
        </Show>
      </div>
    </div>
  )
}

function ListRoot<T>(props: ListProps<T>) {
  const [local] = splitProps(props, [
    'dataSource',
    'renderItem',
    'header',
    'footer',
    'bordered',
    'split',
    'size',
    'itemLayout',
    'grid',
    'loading',
    'empty',
    'pagination',
    'virtual',
    'class',
    'children',
  ])
  const [innerPage, setInnerPage] = createSignal(1)
  const [viewportEl, setViewportEl] = createSignal<HTMLDivElement>()

  const source = () => local.dataSource ?? []
  const pageSize = () => (local.pagination ? (local.pagination.pageSize ?? 10) : source().length)
  const page = () => (local.pagination ? (local.pagination.current ?? innerPage()) : 1)

  const pageItems = createMemo(() => {
    if (!local.pagination) return source()
    const start = (Math.max(1, page()) - 1) * pageSize()
    return source().slice(start, start + pageSize())
  })

  let warnedVirtual = false
  /** 虚拟滚动配置；与 children / grid / pagination 冲突时返回 undefined */
  const virtualConfig = createMemo(() => {
    const config = local.virtual
    if (!config) return undefined
    const conflict = local.children
      ? 'children'
      : local.grid
        ? 'grid'
        : local.pagination
          ? 'pagination'
          : ''
    if (conflict) {
      if (!warnedVirtual) {
        warnedVirtual = true
        devWarn(`List: "virtual" is ignored because "${conflict}" is used at the same time.`)
      }
      return undefined
    }
    return config
  })

  const virtualizer = createVirtualizer({
    count: () => (virtualConfig() ? source().length : 0),
    itemHeight: (index: number) => {
      const height = virtualConfig()?.itemHeight ?? 1
      return typeof height === 'function' ? height(index) : height
    },
    container: () => viewportEl(),
    overscan: () => virtualConfig()?.overscan ?? 3,
  })

  const virtualItems = createMemo(() => {
    if (!virtualConfig()) return []
    const { start, end } = virtualizer.range()
    return source().slice(start, end)
  })

  const renderListItem = (item: T, index: number) =>
    local.renderItem ? (
      local.renderItem(item, index)
    ) : (
      <ListItemRoot>
        <ListItemMetaRoot title={String(item)} />
      </ListItemRoot>
    )

  const changePage = (next: number) => {
    setInnerPage(next)
    if (local.pagination) local.pagination.onChange?.(next, pageSize())
  }

  const showPager = () => !!local.pagination && source().length > pageSize()

  return (
    <div
      class={cn(
        'ew-list',
        local.bordered && 'ew-list--bordered',
        local.split === false && 'ew-list--no-split',
        local.size === 'sm' && 'ew-list--sm',
        local.size === 'lg' && 'ew-list--lg',
        local.itemLayout === 'vertical' && 'ew-list--vertical',
        local.grid && 'ew-list--grid',
        local.class,
      )}
      style={
        local.grid
          ? {
              '--ew-list-columns': String(local.grid.column ?? 3),
              '--ew-list-gutter': `${local.grid.gutter ?? 16}px`,
            }
          : undefined
      }
    >
      <Show when={local.header}>
        <div class="ew-list__header">{local.header}</div>
      </Show>

      <Show
        when={!local.loading}
        fallback={
          <div class="ew-list__loading">
            <Skeleton avatar rows={2} />
          </div>
        }
      >
        <Show
          when={source().length > 0 || local.children}
          fallback={
            <div class="ew-list__empty">
              {isString(local.empty) ? local.empty : (local.empty ?? <Empty size="sm" />)}
            </div>
          }
        >
          <Show
            when={!local.children}
            fallback={<ul class="ew-list__items">{local.children}</ul>}
          >
            <Show
              when={virtualConfig()}
              fallback={
                <ul class="ew-list__items">
                  <For each={pageItems()}>{(item, index) => renderListItem(item, index())}</For>
                </ul>
              }
            >
              {config => (
                <div
                  class="ew-list__viewport"
                  ref={el => setViewportEl(el)}
                  style={{ height: `${config().height}px` }}
                >
                  <ul
                    class="ew-list__items"
                    style={{
                      'padding-top': `${virtualizer.offset().top}px`,
                      'padding-bottom': `${virtualizer.offset().bottom}px`,
                    }}
                  >
                    <For each={virtualItems()}>
                      {(item, index) => renderListItem(item, virtualizer.range().start + index())}
                    </For>
                  </ul>
                </div>
              )}
            </Show>
          </Show>
        </Show>

        <Show when={showPager()}>
          <div class="ew-list__pagination">
            <Pagination
              page={page()}
              pageSize={pageSize()}
              total={source().length}
              onChange={changePage}
            />
          </div>
        </Show>
      </Show>

      <Show when={local.footer}>
        <div class="ew-list__footer">{local.footer}</div>
      </Show>
    </div>
  )
}

export const ListItem = Object.assign(ListItemRoot, { Meta: ListItemMetaRoot })
export const List = Object.assign(ListRoot, { Item: ListItem })
export { ListItemMetaRoot as ListItemMeta }
