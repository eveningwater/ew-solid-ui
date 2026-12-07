import { useNavigate } from '@solidjs/router'
import { Button, StatusBadge, toast, type TableColumn } from 'ew-solid-ui'
import { CrudTable } from '@/admin'
import { PRODUCT_CATEGORIES } from '@/app/constants'
import { money, productStatusLabel, productStatusTone } from '@/app/labels'
import { useAccess } from '@/auth'
import { usePersistedState } from '@/data/persist'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { deleteProduct, fetchProducts } from '@/services/products'
import type { Product } from '@/services/types'

const PAGE_SIZE = 8

/** 商品列表：分类 / 状态筛选，封面与库存预警在表格内展示 */
export default function Products() {
  const navigate = useNavigate()
  const access = useAccess()

  const [keyword, setKeyword] = usePersistedState('products:keyword', '')
  const [category, setCategory] = usePersistedState('products:category', '')
  const [status, setStatus] = usePersistedState('products:status', '')
  const [page, setPage] = usePersistedState('products:page', 1)

  const query = createQuery(
    () => `products?page=${page()}&keyword=${keyword()}&category=${category()}&status=${status()}`,
    () =>
      fetchProducts({
        page: page(),
        pageSize: PAGE_SIZE,
        keyword: keyword(),
        category: category(),
        status: status(),
      }),
    { staleTime: 10_000 },
  )

  const refresh = () => {
    invalidateQueries('products')
    invalidateQueries('analytics:products')
  }

  const remove = async (product: Product) => {
    try {
      await deleteProduct(product.id)
      refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  const columns = [
    {
      key: 'name',
      title: t('products.name'),
      render: (product: Product) => (
        <div class="ew-full-product-cell">
          <span class="ew-full-product-cover">
            {product.cover ? <img src={product.cover} alt={product.name} /> : '图'}
          </span>
          <span class="ew-full-product-cell__name">{product.name}</span>
        </div>
      ),
    },
    { key: 'category', title: t('products.category'), field: 'category' },
    {
      key: 'price',
      title: t('products.price'),
      align: 'right',
      render: (product: Product) => money(product.price),
    },
    {
      key: 'stock',
      title: t('products.stock'),
      align: 'center',
      render: (product: Product) => (
        <StatusBadge
          label={`${product.stock}${product.stock < 20 ? ` · ${t('products.lowStock')}` : ''}`}
          tone={product.stock < 20 ? 'warning' : 'success'}
        />
      ),
    },
    {
      key: 'status',
      title: t('common.status'),
      render: (product: Product) => (
        <StatusBadge label={productStatusLabel(product.status)} tone={productStatusTone(product.status)} />
      ),
    },
    { key: 'createdAt', title: t('products.createdAt'), field: 'createdAt' },
  ] satisfies TableColumn<Product>[]

  return (
    <CrudTable<Product>
      title={t('products.title')}
      columns={columns}
      data={query.data()?.list ?? []}
      rowKey={product => product.id}
      loading={query.loading()}
      query={[
        { name: 'keyword', label: t('common.keyword'), placeholder: t('products.name') },
        {
          name: 'category',
          label: t('products.category'),
          control: 'select',
          options: [
            { label: t('common.all'), value: '' },
            ...PRODUCT_CATEGORIES.map(value => ({ label: value, value })),
          ],
        },
        {
          name: 'status',
          label: t('common.status'),
          control: 'select',
          options: [
            { label: t('common.all'), value: '' },
            { label: productStatusLabel('on'), value: 'on' },
            { label: productStatusLabel('off'), value: 'off' },
          ],
        },
      ]}
      defaultQueryValues={{ keyword: keyword(), category: category(), status: status() }}
      onSearch={values => {
        setKeyword(values.keyword ?? '')
        setCategory(values.category ?? '')
        setStatus(values.status ?? '')
        setPage(1)
      }}
      onReset={() => {
        setKeyword('')
        setCategory('')
        setStatus('')
        setPage(1)
      }}
      pagination={{
        page: page(),
        pageSize: PAGE_SIZE,
        total: query.data()?.total ?? 0,
        onChange: setPage,
      }}
      onCreate={access.can('product:write') ? () => navigate('/products/new') : undefined}
      onEdit={access.can('product:write') ? product => navigate(`/products/${product.id}/edit`) : undefined}
      onDelete={access.can('product:write') ? product => remove(product) : undefined}
      deleteConfirm={product => t('common.deleteConfirm') + `（${product.name}）`}
      actionColumnWidth="160px"
    />
  )
}