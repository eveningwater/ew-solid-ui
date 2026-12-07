import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { ControlPanel, type ControlPanelRow } from './ControlPanel'

const createSchema = (onAction = vi.fn()): ControlPanelRow[] => [
  { type: 'heading', label: '场景' },
  { type: 'toggle', key: 'shadows', label: '阴影', value: true, description: '实时软阴影' },
  {
    type: 'range',
    key: 'exposure',
    label: '曝光',
    min: 0,
    max: 200,
    step: 10,
    value: 100,
    unit: '%',
  },
  {
    type: 'select',
    key: 'quality',
    label: '画质',
    options: [
      { label: '低', value: 'low' },
      { label: '高', value: 'high' },
    ],
    value: 'low',
  },
  { type: 'action', key: 'snapshot', label: '截图', kbd: 'S', onClick: onAction },
]

const uniqueKey = (name: string) =>
  `ew-control-panel-test-${name}-${Date.now()}-${Math.round(Math.random() * 1e6)}`

describe('ControlPanel', () => {
  it('按 schema 渲染标题、分组、开关、滑杆、下拉与动作行', () => {
    const { container, getByRole, getByText } = render(() => (
      <ControlPanel schema={createSchema()} title="场景设置" />
    ))

    expect(getByText('场景设置')).toBeTruthy()
    expect(getByText('场景')).toBeTruthy()
    expect(getByText('实时软阴影')).toBeTruthy()

    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')

    const slider = getByRole('slider') as HTMLInputElement
    expect(slider.min).toBe('0')
    expect(slider.max).toBe('200')
    expect(slider.step).toBe('10')
    expect(slider.value).toBe('100')
    expect(container.querySelector('.ew-control-panel__value')?.textContent).toBe('100%')

    expect(getByRole('combobox').getAttribute('aria-label')).toBe('画质')
    expect(getByRole('button', { name: '截图' })).toBeTruthy()
    expect(container.querySelector('.ew-control-panel__kbd')?.textContent).toBe('S')
  })

  it('action 行的 hotkey 注册快捷键并拿到当前快照', () => {
    const onClick = vi.fn()
    render(() => (
      <ControlPanel
        schema={[
          { type: 'toggle', key: 'shadows', label: '阴影', value: true },
          { type: 'action', label: '截图', hotkey: 's', onClick },
        ]}
      />
    ))

    fireEvent.keyDown(document, { key: 's' })

    expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ shadows: true }))
  })

  it('切换开关触发 onChange，reset 恢复默认值', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <ControlPanel schema={createSchema()} onChange={onChange} />)

    fireEvent.click(getByRole('switch'))
    expect(onChange).toHaveBeenCalledWith('shadows', false)
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('false')

    fireEvent.click(getByRole('button', { name: '重置' }))
    expect(getByRole('switch').getAttribute('aria-checked')).toBe('true')
  })

  it('range 输入更新数值文本与 onChange', () => {
    const onChange = vi.fn()
    const { container, getByRole } = render(() => (
      <ControlPanel schema={createSchema()} onChange={onChange} />
    ))

    fireEvent.input(getByRole('slider'), { target: { value: '150' } })

    expect(onChange).toHaveBeenCalledWith('exposure', 150)
    expect(container.querySelector('.ew-control-panel__value')?.textContent).toBe('150%')
  })

  it('values 受控值覆盖内部默认值', () => {
    const { getByRole } = render(() => (
      <ControlPanel schema={createSchema()} values={{ shadows: false }} />
    ))

    expect(getByRole('switch').getAttribute('aria-checked')).toBe('false')
  })

  it('传了 storageKey 时写入 localStorage，reset 清除持久化', () => {
    const key = uniqueKey('persist')
    const { getByRole } = render(() => <ControlPanel schema={createSchema()} storageKey={key} />)

    fireEvent.click(getByRole('switch'))
    expect(JSON.parse(localStorage.getItem(key) ?? '{}')).toEqual({
      shadows: false,
      exposure: 100,
      quality: 'low',
    })

    fireEvent.click(getByRole('button', { name: '重置' }))
    expect(localStorage.getItem(key)).toBeNull()

    localStorage.removeItem(key)
  })

  it('启动时读取持久值，并与 schema 默认值合并', () => {
    const key = uniqueKey('restore')
    localStorage.setItem(key, JSON.stringify({ shadows: false, quality: 'high', removedField: 1 }))

    const { container, getByRole } = render(() => (
      <ControlPanel schema={createSchema()} storageKey={key} />
    ))

    expect(getByRole('switch').getAttribute('aria-checked')).toBe('false')
    // schema 变更后缺失的字段回落到默认值 / Fields missing after a schema change fall back to the defaults
    expect(container.querySelector('.ew-control-panel__value')?.textContent).toBe('100%')

    localStorage.removeItem(key)
  })

  it('action 行回调拿到全部字段的当前值', () => {
    const onAction = vi.fn()
    const { getByRole } = render(() => <ControlPanel schema={createSchema(onAction)} />)

    fireEvent.input(getByRole('slider'), { target: { value: '150' } })
    fireEvent.click(getByRole('button', { name: '截图' }))

    expect(onAction).toHaveBeenCalledWith({ shadows: true, exposure: 150, quality: 'low' })
  })

  it('没有 storageKey 时使用实例唯一 key，且不写入 localStorage', () => {
    const before = localStorage.length
    const { getByRole } = render(() => <ControlPanel schema={createSchema()} />)

    fireEvent.click(getByRole('switch'))

    expect(localStorage.length).toBe(before)
  })

  it('popover 模式点击触发按钮展开，Esc 关闭', async () => {
    const { getByRole } = render(() => (
      <ControlPanel mode="popover" title="场景设置" schema={createSchema()} />
    ))
    const trigger = getByRole('button', { name: '打开控制面板' })

    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(trigger)
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'))

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
  })

  it('drawer 模式在抽屉中渲染面板', async () => {
    const { getByRole } = render(() => (
      <ControlPanel mode="drawer" title="场景设置" schema={createSchema()} />
    ))

    fireEvent.click(getByRole('button', { name: '打开控制面板' }))

    await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy())
    expect(screen.getByText('阴影')).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('popover 在窄屏自动切换为 drawer', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: true,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    )
    const { getByRole } = render(() => (
      <ControlPanel mode="popover" title="场景设置" schema={createSchema()} />
    ))

    fireEvent.click(getByRole('button', { name: '打开控制面板' }))

    await waitFor(() => expect(screen.getByRole('dialog')).toBeTruthy())
    vi.unstubAllGlobals()
  })

  it('reset 触发 onReset 回调', () => {
    const onReset = vi.fn()
    const { getByRole } = render(() => (
      <ControlPanel schema={createSchema()} onReset={onReset} />
    ))

    fireEvent.click(getByRole('button', { name: '重置' }))
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('range 支持 format 与刻度', () => {
    const schema: ControlPanelRow[] = [
      {
        type: 'range',
        key: 'zoom',
        label: '缩放',
        min: 0.5,
        max: 2,
        step: 0.05,
        value: 1.15,
        format: value => `${value.toFixed(2)}×`,
        marks: [
          { value: 0.5, label: '0.5×' },
          { value: 2, label: '2×' },
        ],
      },
    ]
    const { container } = render(() => <ControlPanel schema={schema} />)

    expect(container.querySelector('.ew-control-panel__value')?.textContent).toBe('1.15×')
    const marks = container.querySelectorAll<HTMLElement>('.ew-control-panel__mark')
    expect(marks.length).toBe(2)
    expect(marks[0].style.left).toBe('0%')
    expect(marks[1].style.left).toBe('100%')
  })

  it('segmented 行渲染单选组并回传值', () => {
    const onChange = vi.fn()
    const schema: ControlPanelRow[] = [
      {
        type: 'segmented',
        key: 'quality',
        label: '画质',
        options: [
          { label: '原画', value: 'high' },
          { label: '省电', value: 'low' },
        ],
        value: 'high',
      },
    ]
    const { container, getByRole } = render(() => (
      <ControlPanel schema={schema} onChange={onChange} />
    ))

    expect(container.querySelector('.ew-segmented')).toBeTruthy()
    fireEvent.click(getByRole('radio', { name: '省电' }))
    expect(onChange).toHaveBeenCalledWith('quality', 'low')
  })

  it('number 行渲染数字输入', () => {
    const schema: ControlPanelRow[] = [
      { type: 'number', key: 'focal', label: '焦距', min: 24, max: 200, value: 85, unit: 'mm' },
    ]
    const { container } = render(() => <ControlPanel schema={schema} />)

    expect(container.querySelector('.ew-control-panel__row')).toBeTruthy()
    expect(container.querySelector('.ew-control-panel__unit')?.textContent).toBe('mm')
  })

  it('color 行渲染色板并标记当前色', () => {
    const onChange = vi.fn()
    const schema: ControlPanelRow[] = [
      {
        type: 'color',
        key: 'feather',
        label: '羽色',
        value: '#c96',
        palette: ['#c96', '#456'],
      },
    ]
    const { container, getByRole } = render(() => (
      <ControlPanel schema={schema} onChange={onChange} />
    ))

    expect(getByRole('radiogroup').getAttribute('aria-label')).toBe('羽色')
    const checked = container.querySelector('.ew-control-panel__swatch [aria-checked="true"]')
    expect(checked?.getAttribute('aria-label')).toBe('#c96')

    fireEvent.click(getByRole('radio', { name: '#456' }))
    expect(onChange).toHaveBeenCalledWith('feather', '#456')
  })

  it('可折叠分组收起后续行，标题仍可见', () => {
    const schema: ControlPanelRow[] = [
      { type: 'heading', label: '高级', collapsible: true },
      { type: 'toggle', key: 'shadows', label: '阴影' },
      { type: 'heading', label: '其他' },
      { type: 'toggle', key: 'fog', label: '雾' },
    ]
    const { getByRole, getByText, queryByText } = render(() => (
      <ControlPanel schema={schema} />
    ))

    expect(getByText('阴影')).toBeTruthy()
    const heading = getByRole('button', { name: '高级' })
    expect(heading.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(heading)
    expect(queryByText('阴影')).toBeNull()
    expect(getByText('雾')).toBeTruthy()
    expect(heading.getAttribute('aria-expanded')).toBe('false')
  })

  it('layout="stacked" 让标签在上、控件占满整行', () => {
    const schema: ControlPanelRow[] = [
      {
        type: 'segmented',
        key: 'mode',
        label: '模式',
        layout: 'stacked',
        options: [
          { label: '自动', value: 'auto' },
          { label: '随机', value: 'random' },
        ],
      },
    ]
    const { container } = render(() => <ControlPanel schema={schema} />)
    const row = container.querySelector('.ew-control-panel__row') as HTMLElement

    expect(row.className).toContain('ew-control-panel__row--stacked')
    expect(row.style.gridTemplateColumns).toBe('')
  })

  it('labelWidth / controlWidth 写入行栅格，segmented 支持 minItemWidth', () => {
    const schema: ControlPanelRow[] = [
      {
        type: 'segmented',
        key: 'mode',
        label: '模式',
        labelWidth: 80,
        controlWidth: '60%',
        minItemWidth: 64,
        options: [
          { label: '自动', value: 'auto' },
          { label: '随机', value: 'random' },
        ],
      },
    ]
    const { container } = render(() => <ControlPanel schema={schema} />)
    const row = container.querySelector('.ew-control-panel__row') as HTMLElement
    const segmented = container.querySelector('.ew-segmented') as HTMLElement

    expect(row.style.gridTemplateColumns).toBe('80px 60%')
    expect(segmented.style.getPropertyValue('--ew-segmented-min-item')).toBe('64px')
  })
})