import { Show, createEffect, createSignal } from 'solid-js'
import { useNavigate } from '@solidjs/router'
import { Upload, toast, type SelectOption, type UploadFileItem } from 'ew-solid-ui'
import { FormPage, PageContainer } from '@/admin'
import { PRODUCT_CATEGORIES } from '@/app/constants'
import { productStatusLabel } from '@/app/labels'
import { createQuery, invalidateQueries } from '@/data/query'
import { t } from '@/i18n'
import { createProduct, fetchProduct, updateProduct } from '@/services/products'
import type { ProductStatus } from '@/services/types'
import { uploadFile } from '@/services/upload'

const STATUS_VALUES: ProductStatus[] = ['on', 'off']

/** 新增 / 编辑商品：封面上传复用 Upload + services/upload */
export default function ProductForm(props: { params: Record<string, string> }) {
  const navigate = useNavigate()
  const editing = () => Boolean(props.params.id)
  const [cover, setCover] = createSignal('')
  const [files, setFiles] = createSignal<UploadFileItem[]>([])

  const detail = createQuery(
    () => (props.params.id ? `products:${props.params.id}` : ''),
    () => fetchProduct(props.params.id),
    { enabled: () => editing() },
  )

  createEffect(() => {
    const data = detail.data()
    if (!data) return
    setCover(data.cover ?? '')
    setFiles(
      data.cover
        ? [{ uid: 'cover', name: 'cover', url: data.cover, status: 'done', percent: 100 }]
        : [],
    )
  })

  const categoryOptions = (): SelectOption[] =>
    PRODUCT_CATEGORIES.map(value => ({ label: value, value }))

  const statusOptions = (): SelectOption[] =>
    STATUS_VALUES.map(value => ({ label: productStatusLabel(value), value }))

  const submit = async (values: Record<string, unknown>) => {
    const payload = {
      name: String(values.name ?? ''),
      category: String(values.category ?? PRODUCT_CATEGORIES[0]),
      price: Number(values.price ?? 0),
      stock: Number(values.stock ?? 0),
      status: String(values.status ?? 'on') as ProductStatus,
      description: String(values.description ?? ''),
      cover: cover(),
    }

    try {
      if (editing()) await updateProduct(props.params.id, payload)
      else await createProduct(payload)
      invalidateQueries('products')
      invalidateQueries('analytics:products')
      invalidateQueries('dashboard:stats')
      toast.success(t('common.success'))
      navigate('/products')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common.failed'))
    }
  }

  return (
    <Show
      when={!editing() || detail.data()}
      fallback={
        <PageContainer title={t('products.edit')} loading>
          {null}
        </PageContainer>
      }
    >
      <FormPage
        title={editing() ? t('products.edit') : t('products.new')}
        subtitle={t('products.statusHint')}
        onBack={() => navigate('/products')}
        initialValues={{
          name: detail.data()?.name ?? '',
          category: detail.data()?.category ?? PRODUCT_CATEGORIES[0],
          price: detail.data()?.price ?? 0,
          stock: detail.data()?.stock ?? 0,
          status: detail.data()?.status ?? 'on',
          description: detail.data()?.description ?? '',
        }}
        fields={[
          {
            name: 'name',
            label: t('products.name'),
            required: true,
            rules: [{ required: true, message: t('products.name') }],
          },
          {
            name: 'category',
            label: t('products.category'),
            control: 'select',
            options: categoryOptions(),
          },
          {
            name: 'price',
            label: t('products.price'),
            control: 'number',
            rules: [{ type: 'number', min: 0, message: t('products.price') }],
          },
          {
            name: 'stock',
            label: t('products.stock'),
            control: 'number',
            rules: [{ type: 'number', min: 0, message: t('products.stock') }],
          },
          {
            name: 'status',
            label: t('common.status'),
            control: 'select',
            options: statusOptions(),
          },
          {
            name: 'description',
            label: t('products.description'),
            control: 'textarea',
            span: 2,
          },
          {
            name: 'cover',
            label: t('products.cover'),
            help: t('common.uploadHint'),
            span: 2,
            render: () => (
              <Upload
                class="ew-full-upload"
                files={files()}
                maxCount={1}
                accept="image/*"
                drag
                hint={t('common.uploadHint')}
                customRequest={file => (file.raw ? uploadFile(file.raw) : undefined)}
                onChange={list => {
                  setFiles(list)
                  setCover(list[0]?.url ?? '')
                }}
                onRemove={() => {
                  setFiles([])
                  setCover('')
                }}
              />
            ),
          },
        ]}
        onReset={() => navigate('/products')}
        onSubmit={values => void submit(values)}
      />
    </Show>
  )
}