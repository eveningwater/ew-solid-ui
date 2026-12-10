import { render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { Typewriter, type TypewriterInstance } from './Typewriter'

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

describe('Typewriter 受控模式', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('text 逐字打出并触发 onChar 与 onComplete', () => {
    vi.useFakeTimers()
    const onChar = vi.fn()
    const onComplete = vi.fn()
    const { container } = render(() => (
      <Typewriter text="ab" interval={10} onChar={onChar} onComplete={onComplete} />
    ))

    expect(textOf(container)).toBe('')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('a')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('ab')
    expect(onChar.mock.calls.map(call => call[0])).toEqual(['a', 'b'])
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('type 完成后 resolve(true)，pause 时 resolve(false)，resume 继续并完成', async () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const { container } = render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    const pending = instance!.type('abc')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('a')

    instance!.pause()
    await expect(pending).resolves.toBe(false)
    vi.advanceTimersByTime(100)
    expect(textOf(container)).toBe('a')

    const resumed = instance!.resume()
    vi.advanceTimersByTime(20)
    expect(textOf(container)).toBe('abc')
    await expect(resumed).resolves.toBe(true)
  })

  it('skip 立即显示全文，reset 清空', async () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const { container } = render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    const pending = instance!.type('abcd')
    vi.advanceTimersByTime(10)
    instance!.skip()
    expect(textOf(container)).toBe('abcd')
    await expect(pending).resolves.toBe(true)

    instance!.reset()
    expect(textOf(container)).toBe('')
  })

  it('text 追加时从当前进度续打，不从头重打', () => {
    vi.useFakeTimers()
    const [value, setValue] = createSignal('ab')
    const { container } = render(() => <Typewriter text={value()} interval={10} />)

    vi.advanceTimersByTime(20)
    expect(textOf(container)).toBe('ab')

    setValue('abcd')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('abc')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('abcd')
  })

  it('autoStart={false} 时不自动开打，手动 type 后才逐字输出', () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const { container } = render(() => (
      <Typewriter
        text="ab"
        autoStart={false}
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    vi.advanceTimersByTime(100)
    expect(textOf(container)).toBe('')
    expect(instance!.typing).toBe(false)

    void instance!.type()
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('a')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('ab')
  })

  it('新目标不以当前文本开头时从头重打', () => {
    vi.useFakeTimers()
    const [value, setValue] = createSignal('ab')
    const { container } = render(() => <Typewriter text={value()} interval={10} />)

    vi.advanceTimersByTime(20)
    expect(textOf(container)).toBe('ab')

    setValue('xy')
    expect(textOf(container)).toBe('')

    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('x')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('xy')
  })

  it('typing 与 progress 随进度更新，完成后 progress 为 1', async () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    const pending = instance!.type('abcd')
    expect(instance!.typing).toBe(true)
    expect(instance!.progress).toBe(0)

    vi.advanceTimersByTime(10)
    expect(instance!.progress).toBeCloseTo(0.25)

    vi.advanceTimersByTime(30)
    expect(instance!.progress).toBe(1)
    expect(instance!.typing).toBe(false)
    await expect(pending).resolves.toBe(true)
  })

  it('卸载时进行中的 type resolve(false)', async () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const { unmount } = render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    const pending = instance!.type('abcd')
    vi.advanceTimersByTime(10)
    unmount()

    await expect(pending).resolves.toBe(false)
  })

  it('减弱动效时一次显示全文并触发完成回调，value 直接可读', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      media: '',
      addEventListener() {},
      removeEventListener() {},
    }))
    let instance: TypewriterInstance | undefined
    const onComplete = vi.fn()
    const { container } = render(() => (
      <Typewriter
        text="ab"
        onComplete={onComplete}
        ref={value => {
          instance = value
        }}
      />
    ))

    expect(textOf(container)).toBe('ab')
    expect(onComplete).toHaveBeenCalledTimes(1)
    // onChar 在减弱动效下不会触发，消费方用 value 读全文 / onChar never fires here, read value instead
    expect(instance!.value).toBe('ab')
  })

  it('value 随打字进度更新', () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    void instance!.type('ab')
    expect(instance!.value).toBe('')
    vi.advanceTimersByTime(10)
    expect(instance!.value).toBe('a')
    vi.advanceTimersByTime(10)
    expect(instance!.value).toBe('ab')
  })

  it('skip(text) 直接跳到指定全文', () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const { container } = render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    instance!.skip('xy')
    expect(textOf(container)).toBe('xy')
    expect(instance!.value).toBe('xy')
    expect(instance!.progress).toBe(1)
    expect(instance!.typing).toBe(false)
  })

  it('setValue 写入文本并同步 target / cursor，不触发回调', () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const onChar = vi.fn()
    const onComplete = vi.fn()
    const { container } = render(() => (
      <Typewriter
        interval={10}
        onChar={onChar}
        onComplete={onComplete}
        ref={value => {
          instance = value
        }}
      />
    ))

    instance!.setValue('ab')
    expect(textOf(container)).toBe('ab')
    expect(instance!.value).toBe('ab')
    expect(instance!.progress).toBe(1)
    expect(onChar).not.toHaveBeenCalled()
    expect(onComplete).not.toHaveBeenCalled()

    // 之后 type 以写入的文本为基线续打 / A later type continues from the written text
    void instance!.type('abcd')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('abc')
    vi.advanceTimersByTime(10)
    expect(textOf(container)).toBe('abcd')
    expect(onChar.mock.calls.map(call => call[0])).toEqual(['c', 'd'])
  })

  it('render 接管展示内容，accessor 保持响应', () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    const seen: boolean[] = []
    const { container } = render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
        render={({ value, typing, cursor }) => {
          seen.push(typing())
          return (
            <>
              <mark class="demo">{value()}</mark>
              {cursor}
            </>
          )
        }}
      />
    ))

    void instance!.type('ab')
    const demo = () => container.querySelector('.demo')!
    expect(demo().textContent).toBe('')
    vi.advanceTimersByTime(10)
    expect(demo().textContent).toBe('a')
    vi.advanceTimersByTime(10)
    expect(demo().textContent).toBe('ab')
    expect(seen).toContain(true)

    // 整个 .ew-typewriter__text 元素都被替换，光标由 render 摆放且只有一份
    // The whole .ew-typewriter__text element is replaced; render places the single cursor.
    expect(container.firstElementChild?.classList.contains('ew-typewriter')).toBe(true)
    expect(container.querySelector('.ew-typewriter__text')).toBeNull()
    expect(container.querySelector('.ew-typewriter > .demo')).toBe(demo())
    expect(container.querySelectorAll('.ew-typewriter__cursor')).toHaveLength(1)
    expect(container.querySelector('.ew-typewriter > .ew-typewriter__cursor')).toBeTruthy()
  })

  it('render 不摆放光标时不再自动输出', () => {
    const { container } = render(() => (
      <Typewriter render={({ value }) => <mark class="demo">{value()}</mark>} />
    ))

    expect(container.querySelector('.demo')).toBeTruthy()
    expect(container.querySelector('.ew-typewriter__cursor')).toBeNull()
  })

  it('默认模式仍自动接上文本与光标', () => {
    const { container } = render(() => <Typewriter />)

    expect(container.querySelector('.ew-typewriter__text')).toBeTruthy()
    expect(container.querySelector('.ew-typewriter__cursor')).toBeTruthy()
  })

  it('setValue 打断进行中的 type，Promise resolve(false)', async () => {
    vi.useFakeTimers()
    let instance: TypewriterInstance | undefined
    render(() => (
      <Typewriter
        interval={10}
        ref={value => {
          instance = value
        }}
      />
    ))

    const pending = instance!.type('abcd')
    vi.advanceTimersByTime(10)
    instance!.setValue('zz')

    await expect(pending).resolves.toBe(false)
    expect(instance!.typing).toBe(false)
    expect(instance!.value).toBe('zz')
  })
})
