import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useReadAloud, type ReadAloudAdapterContext, type UseReadAloudReturn } from './useReadAloud'

interface FakeUtterance {
  text: string
  rate: number
  pitch: number
  volume: number
  lang: string
  voice: SpeechSynthesisVoice | null
  onboundary: ((event: { charIndex: number }) => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
}

class FakeSpeechSynthesisUtterance implements FakeUtterance {
  text: string
  rate = 1
  pitch = 1
  volume = 1
  lang = ''
  voice: SpeechSynthesisVoice | null = null
  onboundary: ((event: { charIndex: number }) => void) | null = null
  onend: (() => void) | null = null
  onerror: ((event: { error: string }) => void) | null = null

  constructor(text: string) {
    this.text = text
  }
}

const defineGlobal = (key: string, value: unknown) => {
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
  if (typeof window !== 'undefined' && (window as unknown) !== globalThis) {
    Object.defineProperty(window, key, { configurable: true, writable: true, value })
  }
}

const installSpeech = () => {
  const spoken: FakeUtterance[] = []
  const synth = {
    speak: vi.fn((utterance: FakeUtterance) => spoken.push(utterance)),
    pause: vi.fn(),
    resume: vi.fn(),
    cancel: vi.fn(),
    getVoices: vi.fn(() => [] as SpeechSynthesisVoice[]),
  }
  defineGlobal('SpeechSynthesisUtterance', FakeSpeechSynthesisUtterance)
  defineGlobal('speechSynthesis', synth)
  return { spoken, synth }
}

const withRoot = (fn: () => UseReadAloudReturn) => {
  let result!: UseReadAloudReturn
  const dispose = createRoot(rootDispose => {
    result = fn()
    return rootDispose
  })
  return { result, dispose }
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'speechSynthesis')
  Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance')
  if (typeof window !== 'undefined' && (window as unknown) !== globalThis) {
    Reflect.deleteProperty(window, 'speechSynthesis')
    Reflect.deleteProperty(window, 'SpeechSynthesisUtterance')
  }
  vi.unstubAllGlobals()
})

describe('useReadAloud', () => {
  it('默认走 Web Speech，朗读结束后回到 idle 并回调', async () => {
    const { spoken, synth } = installSpeech()
    const onEnd = vi.fn()
    const { result, dispose } = withRoot(() => useReadAloud({ text: '你好，世界。', onEnd }))

    expect(result.supported).toBe(true)
    expect(result.engine()).toBe('web-speech')

    await result.speak()

    expect(synth.speak).toHaveBeenCalledTimes(1)
    expect(spoken[0].text).toBe('你好，世界。')
    expect(result.state()).toBe('playing')

    spoken[0].onboundary?.({ charIndex: 3 })
    expect(result.progress()).toBeGreaterThan(0)
    expect(result.progress()).toBeLessThan(1)

    spoken[0].onend?.()
    expect(result.state()).toBe('idle')
    expect(result.progress()).toBe(1)
    expect(onEnd).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('长文本按段拆分，逐段顺序朗读', async () => {
    const { spoken } = installSpeech()
    const { result, dispose } = withRoot(() => useReadAloud({ text: 'a'.repeat(200) }))

    await result.speak()
    expect(spoken).toHaveLength(1)
    expect(spoken[0].text).toHaveLength(160)

    spoken[0].onend?.()
    expect(spoken).toHaveLength(2)
    expect(spoken[1].text).toHaveLength(40)

    spoken[1].onend?.()
    expect(result.state()).toBe('idle')
    dispose()
  })

  it('pause / resume / stop 控制内置语音', async () => {
    const { synth } = installSpeech()
    const { result, dispose } = withRoot(() => useReadAloud({ text: '一段文字。' }))

    await result.speak()
    result.pause()
    expect(synth.pause).toHaveBeenCalledTimes(1)
    expect(result.state()).toBe('paused')

    result.resume()
    expect(synth.resume).toHaveBeenCalledTimes(1)
    expect(result.state()).toBe('playing')

    result.stop()
    expect(synth.cancel).toHaveBeenCalled()
    expect(result.state()).toBe('idle')
    expect(result.progress()).toBe(0)

    dispose()
  })

  it('传入 adapter 时播放后端音频并按播放时长更新进度', async () => {
    installSpeech()
    class FakeAudio {
      static instances: FakeAudio[] = []
      onended: (() => void) | null = null
      ontimeupdate: (() => void) | null = null
      onerror: (() => void) | null = null
      currentTime = 0
      duration = 10
      paused = true
      src: string
      play = vi.fn(async () => {
        this.paused = false
      })
      pause = vi.fn(() => {
        this.paused = true
      })

      constructor(src: string) {
        this.src = src
        FakeAudio.instances.push(this)
      }

      removeAttribute(name: string) {
        if (name === 'src') this.src = ''
      }
    }
    vi.stubGlobal('Audio', FakeAudio)

    const adapter = vi.fn(async (_context: ReadAloudAdapterContext) => 'https://cdn.example.com/a.mp3')
    const onEnd = vi.fn()
    const { result, dispose } = withRoot(() =>
      useReadAloud({ text: '你好', adapter, onEnd }),
    )

    expect(result.engine()).toBe('adapter')

    await result.speak()

    expect(adapter).toHaveBeenCalledTimes(1)
    expect(adapter.mock.calls[0][0]).toMatchObject({ text: '你好', rate: 1, volume: 1 })
    expect(result.state()).toBe('playing')

    const audio = FakeAudio.instances[0]
    audio.currentTime = 5
    audio.ontimeupdate?.()
    expect(result.progress()).toBeCloseTo(0.5)

    audio.onended?.()
    expect(result.state()).toBe('idle')
    expect(onEnd).toHaveBeenCalledTimes(1)

    dispose()
  })

  it('停止时中止适配器请求', () => {
    installSpeech()
    let signal!: AbortSignal
    const adapter = vi.fn(({ signal: current }: { signal: AbortSignal }) => {
      signal = current
      return new Promise<string>(() => {})
    })
    const { result, dispose } = withRoot(() => useReadAloud({ text: '你好', adapter }))

    void result.speak()
    expect(result.state()).toBe('loading')
    expect(signal).toBeTruthy()

    result.stop()
    expect(signal.aborted).toBe(true)
    expect(result.state()).toBe('idle')

    dispose()
  })

  it('空文本通过 error 与 onError 反馈', async () => {
    installSpeech()
    const onError = vi.fn()
    const { result, dispose } = withRoot(() => useReadAloud({ text: '   ', onError }))

    await result.speak()

    expect(result.error()).toBe('暂无可朗读的内容')
    expect(onError).toHaveBeenCalledTimes(1)
    expect(result.state()).toBe('idle')

    dispose()
  })

  it('无 Web Speech 且无 adapter 时提示不支持', async () => {
    const onError = vi.fn()
    const { result, dispose } = withRoot(() => useReadAloud({ text: '你好', onError }))

    expect(result.supported).toBe(false)
    expect(result.engine()).toBe('none')

    await result.speak()

    expect(result.error()).toBe('当前浏览器不支持语音朗读')
    expect(onError).toHaveBeenCalledTimes(1)

    dispose()
  })
})