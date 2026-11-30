import { fireEvent, render } from '@solidjs/testing-library'
import { Affix } from './Affix'

describe('Affix', () => {
  it('渲染 children 并透出 offsetTop 距离', () => {
    const { getByText, container } = render(() => (
      <Affix offsetTop={24}>
        <span>吸顶内容</span>
      </Affix>
    ))
    expect(getByText('吸顶内容')).toBeTruthy()
    const root = container.firstElementChild as HTMLElement
    expect(root.style.top).toBe('24px')
  })

  it('挂载后判定为吸顶并回调 onChange', () => {
    const onChange = vi.fn()
    render(() => (
      <Affix offsetTop={10} onChange={onChange}>
        <span>吸顶内容</span>
      </Affix>
    ))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('未达到偏移阈值时不判定为吸顶', () => {
    const onChange = vi.fn()
    render(() => (
      <Affix offsetTop={-1} onChange={onChange}>
        <span>吸顶内容</span>
      </Affix>
    ))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('支持自定义滚动容器，滚动与卸载不报错', () => {
    const scroller = document.createElement('div')
    document.body.appendChild(scroller)
    const onChange = vi.fn()
    const { unmount, getByText } = render(() => (
      <Affix target={() => scroller} onChange={onChange}>
        <span>吸顶内容</span>
      </Affix>
    ))
    expect(getByText('吸顶内容')).toBeTruthy()
    fireEvent.scroll(scroller)
    unmount()
    document.body.removeChild(scroller)
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
