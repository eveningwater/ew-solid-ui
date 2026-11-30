import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Carousel, type CarouselProps } from './Carousel'

const slides = ['A', 'B', 'C']

const renderCarousel = (props: Partial<CarouselProps> = {}) =>
  render(() => <Carousel items={slides} {...props} />)

afterEach(() => {
  vi.useRealTimers()
})

describe('Carousel', () => {
  it('渲染全部轮播项与指示点，首项为激活态', () => {
    const { container, getByRole } = renderCarousel()

    expect(container.querySelectorAll('.ew-carousel__slide')).toHaveLength(3)
    expect(container.querySelector('.ew-carousel__slide--active')?.textContent).toBe('A')
    expect(getByRole('tab', { name: '1' }).getAttribute('aria-selected')).toBe('true')
    expect(getByRole('tab', { name: '2' }).getAttribute('aria-selected')).toBe('false')
  })

  it('点击下一张与指示点后切换激活项', () => {
    const onChange = vi.fn()
    const { container, getByRole } = renderCarousel({ onChange })

    fireEvent.click(getByRole('button', { name: '下一张' }))
    expect(onChange).toHaveBeenLastCalledWith(1)
    expect(container.querySelector('.ew-carousel__slide--active')?.textContent).toBe('B')

    fireEvent.click(getByRole('tab', { name: '3' }))
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(container.querySelector('.ew-carousel__slide--active')?.textContent).toBe('C')
    expect(getByRole('tab', { name: '3' }).getAttribute('aria-selected')).toBe('true')
  })

  it('未开启 loop 时首尾箭头禁用', () => {
    const onChange = vi.fn()
    const { getByRole } = renderCarousel({ onChange })

    const prev = getByRole('button', { name: '上一张' }) as HTMLButtonElement
    const next = getByRole('button', { name: '下一张' }) as HTMLButtonElement
    expect(prev.disabled).toBe(true)

    fireEvent.click(next)
    fireEvent.click(next)
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(next.disabled).toBe(true)
    expect(prev.disabled).toBe(false)
  })

  it('autoplay 按 interval 自动切换', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = renderCarousel({ autoplay: true, interval: 1000, onChange })

    vi.advanceTimersByTime(2000)
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(container.querySelector('.ew-carousel__slide--active')?.textContent).toBe('C')
  })
})
