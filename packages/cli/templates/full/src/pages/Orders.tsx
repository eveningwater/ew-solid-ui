import { useNavigate } from '@solidjs/router'
import { Button, StatusBadge, toast, type TableColumn } from 'ew-solid-ui'
import { CrudTable } from '@/admin'
import { NEXT_ORDER_STATUS, money, orderStatusLabel, orderStatusTone } from '@/app/labels'
import { useAccess } from '@/auth'
import { usePersistedState } from '@/data/persist'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { fetchOrders, updateOrderStatus } from '@/services/orders'
import type { Order, OrderStatus } from '@/services/types'

const PAGE_SIZE = 10
const STATUS_VALUES: OrderStatus[] = ['pending', 'paid', 'shipped', 'completed', 'cancelled']

/** 订单列表：状态筛选 + 分页 + 状态流转 */
export default function Orders() {
  const navigate = useNavigate()
  const access = useAccess()

  const [keyword, setKeyword] = usePersistedState('orders:keyword', '')
  const [status, setStatus] = usePersistedState('orders:status', '')
  const [page, setPage] = usePersistedState('orders:page', 1)

  const query = createQuery(
    () => `orders?page=${page()}&keyword=${keyword()}&status=${status()}`,
    () =>
      fetchOrders({
        page: page(),
        pageSize: PAGE_SIZE,
        keyword: keyword(),
        status: status(),
      }),
    { staleTime: 10_000 },
  )

  const refresh = () => {
    invalidateQueries('orders')
    invalidateQueries('dashboard:stats')
    invalidateQueries('dashboard:trend')
  }

  const advance = async (order: Order) => {
    const next = NEXT_ORDER_STATUS[order.status]
    if (!next) return
    try {
      await updateOrderStatus(order.id, next)
      refresh()
      toast.success(t('orders.statusUpdated'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const columns = [
    { key: 'no', title: t('orders.no'), field: 'no', width: '190px' },
    { key: 'customer', title: t('orders.customer'), field: 'customer' },
    { key: 'phone', title: t('orders.phone'), field: 'phone' },
    {
      key: 'amount',
      title: t('orders.amount'),
      align: 'right',
      render: (order: Order) => money(order.amount),
    },
    {
      key: 'items',
      title: t('orders.items'),
      align: 'center',
      render: (order: Order) => order.items.length,
    },
    {
      key: 'status',
      title: t('common.status'),
      render: (order: Order) => (
        <StatusBadge label={orderStatusLabel(order.status)} tone={orderStatusTone(order.status)} />
      ),
    },
    { key: 'createdAt', title: t('orders.createdAt'), field: 'createdAt', width: '160px' },
  ] satisfies TableColumn<Order>[]

  return (
    <CrudTable<Order>
      title={t('orders.title')}
      columns={columns}
      data={query.data()?.list ?? []}
      rowKey={order => order.id}
      loading={query.loading()}
      query={[
        { name: 'keyword', label: t('common.keyword'), placeholder: t('orders.no') },
        {
          name: 'status',
          label: t('common.status'),
          control: 'select',
          options: [
            { label: t('common.all'), value: '' },
            ...STATUS_VALUES.map(value => ({ label: orderStatusLabel(value), value })),
          ],
        },
      ]}
      defaultQueryValues={{ keyword: keyword(), status: status() }}
      onSearch={values => {
        setKeyword(values.keyword ?? '')
        setStatus(values.status ?? '')
        setPage(1)
      }}
      onReset={() => {
        setKeyword('')
        setStatus('')
        setPage(1)
      }}
      pagination={{
        page: page(),
        pageSize: PAGE_SIZE,
        total: query.data()?.total ?? 0,
        onChange: setPage,
      }}
      actionColumnWidth="200px"
      rowActions={order => (
        <>
          <Button variant="link" size="sm" onClick={() => navigate(`/orders/${order.id}`)}>
            {t('common.detail')}
          </Button>
          {access.can('order:write') && NEXT_ORDER_STATUS[order.status] ? (
            <Button variant="link" size="sm" onClick={() => void advance(order)}>
              {t('orders.next', { status: orderStatusLabel(NEXT_ORDER_STATUS[order.status]!) })}
            </Button>
          ) : null}
        </>
      )}
    />
  )
}