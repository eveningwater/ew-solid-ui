import { Show } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Button, StatusBadge, Timeline, confirmDialog, toast } from 'ew-solid-ui'
import { ProCard, ProTable } from 'ew-solid-pro'
import { DetailPage, ExceptionPage } from '@/admin'
import { NEXT_ORDER_STATUS, money, orderStatusLabel, orderStatusTone } from '@/app/labels'
import { Can } from '@/auth'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { fetchOrder, updateOrderStatus } from '@/services/orders'
import type { Order, OrderItem, OrderStatus } from '@/services/types'

/** 订单详情：明细表格 + 流转时间轴 + 状态操作 */
export default function OrderDetail(props: { params: Record<string, string> }) {
  const navigate = useNavigate()

  const query = createQuery(
    () => `orders:${props.params.id}`,
    () => fetchOrder(props.params.id),
  )

  const order = () => query.data()

  const changeStatus = async (status: OrderStatus, message: string) => {
    const target = order()
    if (!target) return
    if (status === 'cancelled') {
      const ok = await confirmDialog({ message, danger: true })
      if (!ok) return
    }
    try {
      await updateOrderStatus(target.id, status)
      invalidateQueries('orders')
      invalidateQueries('dashboard:stats')
      invalidateQueries('dashboard:trend')
      toast.success(t('orders.statusUpdated'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const next = () => (order() ? NEXT_ORDER_STATUS[order()!.status] : undefined)

  return (
    <Show
      when={!query.error()}
      fallback={<ExceptionPage status={404} onHome={() => navigate('/orders')} />}
    >
      <DetailPage<Order>
        title={order()?.no ?? t('orders.detail')}
        subtitle={order() ? `${t('orders.customer')}：${order()!.customer}` : undefined}
        onBack={() => navigate('/orders')}
        data={order()}
        loading={query.loading() && !order()}
        column={3}
        items={[
          { key: 'no', label: t('orders.no') },
          { key: 'customer', label: t('orders.customer') },
          { key: 'phone', label: t('orders.phone') },
          { key: 'createdAt', label: t('orders.createdAt') },
          { key: 'updatedAt', label: t('orders.updated') },
          {
            label: t('common.status'),
            render: item => (
              <StatusBadge label={orderStatusLabel(item.status)} tone={orderStatusTone(item.status)} />
            ),
          },
          { key: 'amount', label: t('orders.amount'), render: item => money(item.amount) },
          { key: 'remark', label: t('orders.remark'), span: 3 },
        ]}
        footer={
          <div class="ew-full-row">
            <Can permission="order:write">
              <Show when={next()}>
                {status => (
                  <Button
                    variant="primary"
                    onClick={() =>
                      void changeStatus(status(), t('orders.statusUpdated'))
                    }
                  >
                    {t('orders.next', { status: orderStatusLabel(status()) })}
                  </Button>
                )}
              </Show>
            </Can>
            <Can permission="order:write">
              <Show when={order() && order()!.status !== 'cancelled' && order()!.status !== 'completed'}>
                <Button
                  variant="danger"
                  onClick={() => void changeStatus('cancelled', t('orders.cancel'))}
                >
                  {t('orders.cancel')}
                </Button>
              </Show>
            </Can>
          </div>
        }
      >
        <div class="ew-full-stack">
          <ProTable<OrderItem>
            title={t('orders.productList')}
            columns={[
              { key: 'name', title: t('orders.product'), field: 'name' },
              { key: 'price', title: t('orders.price'), align: 'right', render: item => money(item.price) },
              { key: 'quantity', title: t('orders.quantity'), align: 'center', field: 'quantity' },
              {
                key: 'subtotal',
                title: t('orders.subtotal'),
                align: 'right',
                render: item => money(item.price * item.quantity),
              },
            ]}
            data={order()?.items ?? []}
            rowKey={item => item.productId}
          />

          <ProCard title={t('orders.timeline')} padding="sm">
            <Timeline
              items={[
                {
                  title: t('orders.created'),
                  time: order()?.createdAt,
                  content: order()?.no,
                  color: 'primary',
                },
                {
                  title: t('common.status'),
                  time: order()?.updatedAt,
                  content: order() ? orderStatusLabel(order()!.status) : undefined,
                  color: order()?.status === 'cancelled' ? 'danger' : 'success',
                },
              ]}
            />
          </ProCard>
        </div>
      </DetailPage>
    </Show>
  )
}