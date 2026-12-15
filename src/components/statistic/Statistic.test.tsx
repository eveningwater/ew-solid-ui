import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { Statistic } from './Statistic'

describe('Statistic', () => {
  it('渲染标题、千分位数值与前后缀', () => {
    const { getByText } = render(() => (
      <Statistic title="总销售额" value={1280432.5} precision={2} prefix="¥" suffix="元" />
    ))

    expect(getByText('总销售额')).toBeTruthy()
    expect(getByText('1,280,432.50')).toBeTruthy()
    expect(getByText('¥')).toBeTruthy()
    expect(getByText('元')).toBeTruthy()
  })

  it('字符串数值原样展示', () => {
    const { getByText } = render(() => <Statistic value="+18.6%" />)
    expect(getByText('+18.6%')).toBeTruthy()
  })

  it('负数与自定义分隔符格式化正确', () => {
    const negative = render(() => <Statistic value={-8642.125} precision={1} />)
    expect(negative.getByText('-8,642.1')).toBeTruthy()

    const spaced = render(() => (
      <Statistic value={1280432.5} precision={2} groupSeparator=" " decimalSeparator="," />
    ))
    expect(spaced.getByText('1 280 432,50')).toBeTruthy()
  })

  it('loading 时展示骨架屏且不渲染数值', () => {
    const { container, queryByText } = render(() => <Statistic value={0} loading />)

    expect(queryByText('0')).toBeNull()
    expect(container.querySelector('.ew-skeleton')).toBeTruthy()
  })

  it('as="output" 时数值区使用 output 语义并支持 for', () => {
    const { container } = render(() => <Statistic value={42} as="output" for="qty" />)
    const output = container.querySelector('output')
    expect(output?.textContent).toBe('42')
    expect(output?.getAttribute('for')).toBe('qty')

    const plain = render(() => <Statistic value={1} />)
    expect(plain.container.querySelector('output')).toBeNull()
  })

  it('as="output" 默认关闭 live 播报，live 时交回原生 status', () => {
    const quiet = render(() => <Statistic value={1} as="output" />)
    expect(quiet.container.querySelector('output')?.getAttribute('aria-live')).toBe('off')

    const loud = render(() => <Statistic value={1} as="output" live />)
    expect(loud.container.querySelector('output')?.hasAttribute('aria-live')).toBe(false)
  })

  it('默认标题在前，layout="value-first" 时 DOM 顺序反转', () => {
    const normal = render(() => <Statistic title="总销售额" value={12} />)
    const normalChildren = Array.from(
      (normal.container.firstElementChild as HTMLElement).children,
    ).map(node => node.className)
    expect(normalChildren).toEqual(['ew-statistic__title', 'ew-statistic__value'])

    const reversed = render(() => <Statistic title="总销售额" value={12} layout="value-first" />)
    const root = reversed.container.firstElementChild as HTMLElement
    expect(root.classList.contains('ew-statistic--value-first')).toBe(true)
    expect(Array.from(root.children).map(node => node.className)).toEqual([
      'ew-statistic__value',
      'ew-statistic__title',
    ])
  })
})
