import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Descriptions, type DescriptionItem } from './Descriptions'

const items: DescriptionItem[] = [
  { label: '姓名', value: '张三' },
  { label: '年龄', value: '28' },
  { label: '邮箱', value: 'zhangsan@example.com', span: 2 },
]

describe('Descriptions', () => {
  it('渲染所有标签与取值', () => {
    const { container, getByText } = render(() => <Descriptions items={items} />)

    expect(container.querySelectorAll('.ew-descriptions__item')).toHaveLength(3)
    expect(getByText('姓名')).toBeTruthy()
    expect(getByText('张三')).toBeTruthy()
    expect(getByText('zhangsan@example.com')).toBeTruthy()
  })

  it('渲染标题与右侧附加内容', () => {
    const { getByText, container } = render(() => (
      <Descriptions title="用户信息" extra={<button>编辑</button>} items={items} />
    ))

    expect(getByText('用户信息')).toBeTruthy()
    expect(getByText('编辑')).toBeTruthy()
    expect(container.querySelector('.ew-descriptions__header')).toBeTruthy()
  })

  it('bordered / size 组合生效', () => {
    const { container } = render(() => (
      <Descriptions bordered size="sm" column={2} items={items} />
    ))

    const root = container.querySelector('.ew-descriptions') as HTMLElement
    expect(root.classList.contains('ew-descriptions--bordered')).toBe(true)
    expect(root.classList.contains('ew-descriptions--sm')).toBe(true)
    expect(container.querySelectorAll('.ew-descriptions__item')).toHaveLength(3)
  })
})
