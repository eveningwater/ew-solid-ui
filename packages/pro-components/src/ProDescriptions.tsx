import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import {
  Descriptions,
  Empty,
  Skeleton,
  cn,
  type DescriptionItem,
} from 'ew-solid-ui'

export interface ProDescriptionsItem<T = Record<string, unknown>> {
  /** 取自 data 的字段名；提供 render 时可不传 */
  key?: keyof T & string
  label: JSX.Element | string
  value?: JSX.Element | string
  render?: (data: T) => JSX.Element
  /** 跨列数，默认 1 */
  span?: number
}

export interface ProDescriptionsProps<T = Record<string, unknown>> {
  data?: T
  items: ProDescriptionsItem<T>[]
  /** 每行列数，默认 3 */
  column?: number
  bordered?: boolean
  size?: 'sm' | 'md'
  title?: JSX.Element | string
  extra?: JSX.Element
  loading?: boolean
  /** 无数据时的文案 */
  emptyText?: JSX.Element | string
  class?: string
}

/** 高级描述列表：schema 驱动取值 / 自定义渲染，内置加载与空态 */
export function ProDescriptions<T = Record<string, unknown>>(props: ProDescriptionsProps<T>) {
  const [local] = splitProps(props, [
    'data',
    'items',
    'column',
    'bordered',
    'size',
    'title',
    'extra',
    'loading',
    'emptyText',
    'class',
  ])

  const resolved = createMemo<DescriptionItem[]>(() =>
    local.items.map((item, index) => {
      const data = local.data
      const value =
        item.render && data !== undefined
          ? item.render(data)
          : item.value ??
            (item.key && data !== undefined
              ? ((data as Record<string, unknown>)[item.key] as JSX.Element)
              : undefined)
      return { key: item.key ?? String(index), label: item.label, value, span: item.span }
    }),
  )

  return (
    <div class={cn('ew-pro-descriptions', local.class)}>
      <Show
        when={!local.loading}
        fallback={
          <div class="ew-pro-descriptions__loading">
            <Skeleton rows={4} />
          </div>
        }
      >
        <Show
          when={local.data !== undefined}
          fallback={
            <div class="ew-pro-descriptions__empty">
              <Empty size="sm" description={local.emptyText} />
            </div>
          }
        >
          <Descriptions
            items={resolved()}
            column={local.column}
            bordered={local.bordered}
            size={local.size}
            title={local.title}
            extra={local.extra}
          />
        </Show>
      </Show>
    </div>
  )
}
