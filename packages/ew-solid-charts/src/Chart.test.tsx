import { render, waitFor } from '@solidjs/testing-library'
import { Chart } from './Chart'
import type { ChartSeries } from './types'

const mocks = vi.hoisted(() => {
  const instance = {
    setOption: vi.fn((..._args: unknown[]) => undefined),
    resize: vi.fn(),
    dispose: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  }
  const init = vi.fn((..._args: unknown[]) => instance)
  const loadECharts = vi.fn(() => Promise.resolve({ init }))
  return { instance, init, loadECharts }
})

vi.mock('./echarts', () => ({ loadECharts: mocks.loadECharts }))

const series: ChartSeries[] = [{ name: 'sales', data: [12, 18, 9] }]

describe('Chart', () => {
  beforeEach(() => {
    mocks.init.mockClear()
    mocks.loadECharts.mockClear()
    Object.values(mocks.instance).forEach(fn => fn.mockClear())
  })

  it('loading 时渲染加载遮罩并标记 aria-busy', () => {
    const { container } = render(() => (
      <Chart series={series} categories={['一月', '二月', '三月']} loading />
    ))
    const host = container.querySelector('.ew-chart') as HTMLElement
    expect(host.getAttribute('aria-busy')).toBe('true')
    expect(container.querySelector('.ew-chart__spinner')).not.toBeNull()
    expect(container.querySelector('.ew-chart__overlay')?.getAttribute('aria-label')).toBe(
      'Loading',
    )
  })

  it('非 loading 时不渲染加载遮罩', () => {
    const { container } = render(() => <Chart series={series} />)
    expect(container.querySelector('.ew-chart__spinner')).toBeNull()
    expect(mocks.init).not.toHaveBeenCalled()
  })

  it('无数据时进入空态遮罩', async () => {
    const { container } = render(() => <Chart series={[]} />)
    await waitFor(() => expect(mocks.init).toHaveBeenCalled())

    const empty = container.querySelector('.ew-chart__overlay--empty')
    expect(empty).not.toBeNull()
    expect(empty!.getAttribute('aria-label')).toBe('No data')
  })

  it('series 全部为空数组时同样进入空态', async () => {
    const { container } = render(() => <Chart series={[{ name: 'a', data: [] }]} />)
    await waitFor(() => expect(mocks.init).toHaveBeenCalled())
    expect(container.querySelector('.ew-chart__overlay--empty')).not.toBeNull()
  })

  it('empty={true} 时即使有数据也显示空态', async () => {
    const { container } = render(() => <Chart series={series} empty />)
    await waitFor(() => expect(mocks.init).toHaveBeenCalled())
    expect(container.querySelector('.ew-chart__overlay--empty')).not.toBeNull()
  })

  it('有数据时初始化实例并 setOption 传入系列', async () => {
    const { container } = render(() => (
      <Chart type="bar" series={series} categories={['一月', '二月', '三月']} />
    ))

    await waitFor(() => expect(mocks.init).toHaveBeenCalledTimes(1))
    expect(mocks.init.mock.calls[0][0]).toBe(container.querySelector('.ew-chart__canvas'))
    expect(mocks.init.mock.calls[0][2]).toEqual({ renderer: 'canvas' })

    await waitFor(() => expect(mocks.instance.setOption).toHaveBeenCalled())
    const [option, opts] = mocks.instance.setOption.mock.calls[0] as [
      Record<string, unknown>,
      Record<string, unknown>,
    ]
    expect(opts).toEqual({ notMerge: true })
    const builtSeries = option.series as Array<Record<string, unknown>>
    expect(builtSeries).toHaveLength(1)
    expect(builtSeries[0].type).toBe('bar')
    expect(builtSeries[0].name).toBe('sales')
    expect(builtSeries[0].data).toEqual([12, 18, 9])
    expect(container.querySelector('.ew-chart__overlay--empty')).toBeNull()
  })

  it('options 逃生口浅合并到最终配置', async () => {
    render(() => <Chart series={series} options={{ backgroundColor: '#000' }} />)

    await waitFor(() => expect(mocks.instance.setOption).toHaveBeenCalled())
    const [option] = mocks.instance.setOption.mock.calls[0] as [Record<string, unknown>]
    expect(option.backgroundColor).toBe('#000')
  })

  it('onEvents 绑定到实例上，卸载时解绑', async () => {
    const onClick = vi.fn()
    const { unmount } = render(() => <Chart series={series} onEvents={{ click: onClick }} />)

    await waitFor(() => expect(mocks.instance.on).toHaveBeenCalledWith('click', onClick))

    const handler = mocks.instance.on.mock.calls[0][1] as (params: unknown) => void
    handler({ name: 'sales' })
    expect(onClick).toHaveBeenCalledWith({ name: 'sales' })

    unmount()
    expect(mocks.instance.off).toHaveBeenCalledWith('click')
  })

  it('卸载时 dispose 图表实例', async () => {
    const { unmount } = render(() => <Chart series={series} />)
    await waitFor(() => expect(mocks.init).toHaveBeenCalledTimes(1))

    unmount()
    expect(mocks.instance.dispose).toHaveBeenCalledTimes(1)
  })

  it('ariaLabel 与高度写入容器', () => {
    const { container } = render(() => <Chart series={series} ariaLabel="销售额趋势" height={320} />)
    const host = container.querySelector('.ew-chart') as HTMLElement
    expect(host.getAttribute('role')).toBe('img')
    expect(host.getAttribute('aria-label')).toBe('销售额趋势')
    expect(host.style.getPropertyValue('height')).toBe('320px')
  })

  it('高度支持字符串，缺省 280px', () => {
    const custom = render(() => <Chart series={series} height="50vh" />)
    expect(
      (custom.container.querySelector('.ew-chart') as HTMLElement).style.getPropertyValue('height'),
    ).toBe('50vh')

    const fallback = render(() => <Chart series={series} />)
    expect(
      (fallback.container.querySelector('.ew-chart') as HTMLElement).style.getPropertyValue(
        'height',
      ),
    ).toBe('280px')
  })

  it('echarts 加载失败时展示错误遮罩', async () => {
    mocks.loadECharts.mockImplementationOnce(() => Promise.reject(new Error('boom')))
    const { container } = render(() => <Chart series={series} />)

    await waitFor(() => expect(container.querySelector('.ew-chart__overlay--error')).not.toBeNull())
    expect(container.querySelector('[role="alert"]')).not.toBeNull()
  })
})
