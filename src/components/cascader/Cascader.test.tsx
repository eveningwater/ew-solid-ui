import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Cascader } from './Cascader'

/** 与 getViewportBounds 的回退保持一致 / Mirrors the fallback in getViewportBounds */
const viewportHeight = () => document.documentElement.clientHeight || window.innerHeight

const createRect = (top: number, height: number) =>
  ({
    top,
    bottom: top + height,
    left: 0,
    right: 240,
    width: 240,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect

const OPTIONS = [
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'shanghai', label: '上海' },
      { value: 'hangzhou', label: '杭州' },
    ],
  },
  { value: 'north', label: '华北', children: [{ value: 'beijing', label: '北京' }] },
]

describe('Cascader', () => {
  it('无值时展示占位文案', () => {
    const { getByText, getByRole } = render(() => (
      <Cascader options={OPTIONS} placeholder="请选择城市" />
    ))
    expect(getByText('请选择城市')).toBeTruthy()
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('false')
  })

  it('逐级展开并选中叶子后回调完整路径', () => {
    const onChange = vi.fn()
    const { getByRole, getByText, getAllByRole } = render(() => (
      <Cascader options={OPTIONS} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择/ }))
    expect(getAllByRole('option')).toHaveLength(2)
    expect(getAllByRole('option')[0].classList.contains('ewcp-button--text')).toBe(true)

    fireEvent.click(getByRole('option', { name: /华东/ }))
    fireEvent.click(getByRole('option', { name: /上海/ }))

    expect(onChange).toHaveBeenCalledWith(['east', 'shanghai'])
    expect(getByText('华东')).toBeTruthy()
    expect(getByText('上海')).toBeTruthy()
    expect(getByRole('button', { name: /上海/ }).getAttribute('aria-expanded')).toBe('false')
  })

  it('clearable 时点击清除按钮回调空路径', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Cascader options={OPTIONS} value={['east', 'shanghai']} clearable onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: 'clear' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('disabled 时无法展开面板', () => {
    const { getByRole, queryAllByRole } = render(() => (
      <Cascader options={OPTIONS} disabled />
    ))
    const trigger = getByRole('button') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)
    fireEvent.click(trigger)
    expect(queryAllByRole('option')).toHaveLength(0)
  })

  it('下方空间不足时给面板加上向上翻转的类名', () => {
    // happy-dom 没有布局：拦下 rAF 手动触发，面板高度打桩 / No layout in happy-dom: capture rAF and stub the panel height
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const { getByRole, container } = render(() => <Cascader options={OPTIONS} />)
    const root = container.querySelector('.ew-cascader') as HTMLElement
    root.getBoundingClientRect = () => createRect(viewportHeight() - 40, 32)

    fireEvent.click(getByRole('button', { name: /请选择/ }))
    const panel = container.querySelector('.ew-cascader__panel') as HTMLElement
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 300 })
    frames.forEach(callback => callback(0))

    expect(panel.classList.contains('ew-cascader__panel--top')).toBe(true)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
