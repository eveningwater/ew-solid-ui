import { render } from '@solidjs/testing-library'
import { Typewriter } from './Typewriter'

const textOf = (container: HTMLElement) =>
  (container.querySelector('.ew-typewriter__text') as HTMLElement).textContent

describe('Typewriter', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('挂载后清空文本并逐字打出，loop={false} 停在完整单词', () => {
    vi.useFakeTimers()
    const { container } = render(() => (
      <Typewriter words={['ab']} typingSpeed={10} pause={20} loop={false} />
    ))

    expect(textOf(container)).toBe('')

    vi.advanceTimersByTime(280)
    expect(textOf(container)).toBe('a')

    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('ab')

    // 最后一个词且不循环：不再继续删除或重打
    vi.advanceTimersByTime(5000)
    expect(textOf(container)).toBe('ab')
  })

  it('loop 时删除后切换到下一个词并回到第一个词', () => {
    vi.useFakeTimers()
    const { container } = render(() => (
      <Typewriter
        words={['a', 'b']}
        typingSpeed={10}
        deletingSpeed={10}
        pause={10}
        loop
      />
    ))

    // 打出第一个词 'a'
    vi.advanceTimersByTime(280)
    expect(textOf(container)).toBe('a')

    // 停留后删除为空
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('')

    // 切换后打出第二个词 'b'
    vi.advanceTimersByTime(260)
    expect(textOf(container)).toBe('b')

    // 停留 + 删除为空
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('')

    // 切换后回到第一个词 'a'
    vi.advanceTimersByTime(260)
    expect(textOf(container)).toBe('a')
  })

  it('cursor={false} 时不渲染光标，默认渲染光标', () => {
    vi.useFakeTimers()
    const without = render(() => <Typewriter words={['x']} cursor={false} />)
    expect(without.container.querySelector('.ew-typewriter__cursor')).toBeNull()

    const withCursor = render(() => <Typewriter words={['x']} />)
    const cursor = withCursor.container.querySelector('.ew-typewriter__cursor')
    expect(cursor).not.toBeNull()
    expect(cursor!.getAttribute('aria-hidden')).toBe('true')
  })

  it('组件卸载后清理定时器，不再更新文本', () => {
    vi.useFakeTimers()
    const clear = vi.spyOn(window, 'clearTimeout')
    const { container, unmount } = render(() => <Typewriter words={['abcd']} />)

    vi.advanceTimersByTime(280)
    const before = textOf(container)
    unmount()
    vi.advanceTimersByTime(5000)

    expect(clear).toHaveBeenCalled()
    expect(before).toBe('a')
    clear.mockRestore()
  })
})
