import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { InputField, List, ListItem, Tag, cn, useLocale } from 'ew-solid-ui'

export interface ProListItem {
  key: string
  title: JSX.Element | string
  description?: JSX.Element | string
  avatar?: JSX.Element
  tags?: string[]
  /** 标题与描述之外的补充内容 */
  content?: JSX.Element
  extra?: JSX.Element
  actions?: JSX.Element[]
}

export interface ProListPagination {
  pageSize?: number
  current?: number
  onChange?: (page: number, pageSize: number) => void
}

export interface ProListProps {
  dataSource: ProListItem[]
  headerTitle?: JSX.Element | string
  /** 头部右侧操作区 */
  toolbar?: JSX.Element
  /** 是否展示关键词搜索，默认 false */
  searchable?: boolean
  searchPlaceholder?: string
  /** 关键词变化回调；为提供时列表内部按标题 / 描述 / 标签过滤 */
  onSearch?: (keyword: string) => void
  grid?: { column?: number; gutter?: number }
  loading?: boolean
  itemLayout?: 'horizontal' | 'vertical'
  bordered?: boolean
  /** 底部分页，传 false 关闭 */
  pagination?: false | ProListPagination
  empty?: JSX.Element | string
  class?: string
}

/** 高级列表：宫格卡片、标题工具栏、关键词过滤与分页，条目复用 List / ListItem */
export function ProList(props: ProListProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'dataSource',
    'headerTitle',
    'toolbar',
    'searchable',
    'searchPlaceholder',
    'onSearch',
    'grid',
    'loading',
    'itemLayout',
    'bordered',
    'pagination',
    'empty',
    'class',
  ])

  const [keyword, setKeyword] = createSignal('')

  const filtered = createMemo(() => {
    const text = keyword().trim().toLowerCase()
    if (!text) return local.dataSource
    return local.dataSource.filter(item => {
      const haystack = [
        typeof item.title === 'string' ? item.title : '',
        typeof item.description === 'string' ? item.description : '',
        ...(item.tags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(text)
    })
  })

  const search = (value: string) => {
    setKeyword(value)
    local.onSearch?.(value)
  }

  const header = () => {
    if (local.headerTitle === undefined && !local.toolbar && !local.searchable) return undefined
    return (
      <div class="ew-pro-list__header">
        <div class="ew-pro-list__heading">
          <span class="ew-pro-list__title">{local.headerTitle}</span>
          <div class="ew-pro-list__toolbar">{local.toolbar}</div>
        </div>
        <Show when={local.searchable}>
          <InputField
            type="search"
            class="ew-pro-list__search"
            placeholder={local.searchPlaceholder ?? t.pro.search}
            value={keyword()}
            onInput={search}
          />
        </Show>
      </div>
    )
  }

  return (
    <List
      class={cn('ew-pro-list', local.class)}
      header={header()}
      dataSource={filtered()}
      loading={local.loading}
      bordered={local.bordered}
      itemLayout={local.itemLayout ?? 'vertical'}
      grid={
        local.grid === undefined
          ? undefined
          : { column: local.grid.column ?? 3, gutter: local.grid.gutter ?? 16 }
      }
      pagination={local.pagination === false ? false : local.pagination}
      empty={local.empty}
      renderItem={item => (
        <ListItem
          class="ew-pro-list__item"
          actions={item.actions}
          extra={item.extra}
        >
          <ListItem.Meta avatar={item.avatar} title={item.title} description={item.description} />
          <Show when={item.tags?.length}>
            <div class="ew-pro-list__tags">
              <For each={item.tags}>{tag => <Tag size="sm">{tag}</Tag>}</For>
            </div>
          </Show>
          <Show when={item.content}>
            <div class="ew-pro-list__content">{item.content}</div>
          </Show>
        </ListItem>
      )}
    />
  )
}
