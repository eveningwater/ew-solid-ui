import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Scrollbar, type ScrollbarInstance } from './Scrollbar'

describe('Scrollbar', () => {
  it('渲染滚动容器、内容容器与两条自定义滑块', () => {
    const { container } = render(() => (
      <Scrollbar height={200}>
        <div>content</div>
      </Scrollbar>
    ))

    const root = container.querySelector('.ew-scrollbar') as HTMLElement
    expect(root.style.height).toBe('200px')
    expect(container.querySelector('.ew-scrollbar__wrap')).toBeTruthy()
    expect(container.querySelector('.ew-scrollbar__view')?.textContent).toBe('content')
    expect(container.querySelectorAll('.ew-scrollbar__bar')).toHaveLength(2)
  })

  it('native 模式只保留滚动容器', () => {
    const { container } = render(() => (
      <Scrollbar native maxHeight={160}>
        <div>content</div>
      </Scrollbar>
    ))

    const root = container.querySelector('.ew-scrollbar') as HTMLElement
    expect(root.classList.contains('ew-scrollbar--native')).toBe(true)
    expect(root.style.maxHeight).toBe('160px')
    expect(container.querySelectorAll('.ew-scrollbar__bar')).toHaveLength(0)
  })

  it('always 模式挂上常显类名', () => {
    const { container } = render(() => (
      <Scrollbar always>
        <div>content</div>
      </Scrollbar>
    ))
    expect(container.querySelector('.ew-scrollbar')?.classList.contains('ew-scrollbar--always')).toBe(
      true,
    )
  })

  it('滚动时回调原生偏移', () => {
    const onScroll = vi.fn()
    const { container } = render(() => (
      <Scrollbar height={100} onScroll={onScroll}>
        <div>content</div>
      </Scrollbar>
    ))

    const wrap = container.querySelector('.ew-scrollbar__wrap') as HTMLElement
    Object.defineProperty(wrap, 'scrollTop', { value: 24, writable: true, configurable: true })
    Object.defineProperty(wrap, 'scrollLeft', { value: 8, writable: true, configurable: true })

    fireEvent.scroll(wrap)
    expect(onScroll).toHaveBeenCalledWith({ scrollTop: 24, scrollLeft: 8 })
  })

  it('ref 暴露两个容器与滚动方法', () => {
    let instance: ScrollbarInstance | undefined
    const { container } = render(() => (
      <Scrollbar
        height={120}
        ref={value => {
          instance = value
        }}
      >
        <div style={{ height: '400px' }}>tall</div>
      </Scrollbar>
    ))

    const wrap = container.querySelector('.ew-scrollbar__wrap') as HTMLElement
    expect(instance?.wrapRef).toBe(wrap)
    expect(instance?.viewRef).toBe(container.querySelector('.ew-scrollbar__view'))

    Object.defineProperty(wrap, 'scrollTop', { value: 0, writable: true, configurable: true })
    instance?.setScrollTop(60)
    expect(wrap.scrollTop).toBe(60)

    instance?.setScrollLeft(12)
    expect(wrap.scrollLeft).toBe(12)
    expect(() => instance?.update()).not.toThrow()
  })
})