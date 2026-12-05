import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  useVoiceInput,
  type UseVoiceInputOptions,
  type UseVoiceInputReturn,
  type VoiceRecorder,
  type VoiceTranscribeContext,
} from './useVoiceInput'

const flush = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

const createRecorder = (
  audio: Blob | null = new Blob(['wav'], { type: 'audio/wav' }),
): VoiceRecorder & { stop: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn> } => ({
  stop: vi.fn(async () => audio),
  cancel: vi.fn(),
  analyser: null,
})

const mount = (options: UseVoiceInputOptions) => {
  let view!: UseVoiceInputReturn
  const dispose = createRoot(dispose => {
    view = useVoiceInput(options)
    return dispose
  })
  return { view, dispose }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('useVoiceInput', () => {
  it('自定义录音器：开始、计时、结束并转写', async () => {
    vi.useFakeTimers()
    const audio = new Blob(['wav'], { type: 'audio/wav' })
    const recorder = createRecorder(audio)
    const transcribe = vi.fn(async (_audio: Blob, _context: VoiceTranscribeContext) => '  你好  ')
    const onText = vi.fn()
    const { view } = mount({ transcribe, onText, recorder: async () => recorder })

    expect(view.available).toBe(true)
    await view.start()
    expect(view.status()).toBe('recording')

    await vi.advanceTimersByTimeAsync(1500)
    expect(view.seconds()).toBe(1)

    await view.stop()
    expect(recorder.stop).toHaveBeenCalledTimes(1)
    expect(transcribe).toHaveBeenCalledTimes(1)
    const [audioArg, context] = transcribe.mock.calls[0]
    expect(audioArg).toBe(audio)
    expect(context.mimeType).toBe('audio/wav')
    expect(context.duration).toBe(1)
    expect(onText).toHaveBeenCalledWith('你好', { duration: 1 })
    expect(view.result()).toBe('你好')
    expect(view.status()).toBe('idle')
  })

  it('转写中 cancel 中止请求且不回填文本', async () => {
    let received!: AbortSignal
    const transcribe = vi.fn(
      (_audio: Blob, context: { signal: AbortSignal }) =>
        new Promise<string>((_resolve, reject) => {
          received = context.signal
          context.signal.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          )
        }),
    )
    const onText = vi.fn()
    const recorder = createRecorder()
    const { view } = mount({ transcribe, onText, recorder: async () => recorder })

    await view.start()
    const pending = view.stop()
    await flush()
    expect(view.status()).toBe('transcribing')

    view.cancel()
    expect(received.aborted).toBe(true)
    await pending
    expect(onText).not.toHaveBeenCalled()
    expect(view.status()).toBe('idle')
  })

  it('转写失败与空结果分别回调 transcribe / empty', async () => {
    const failure = new Error('asr failed')
    const transcribe = vi.fn(async () => {
      throw failure
    })
    const onError = vi.fn()
    const failed = mount({ transcribe, onError, recorder: async () => createRecorder() })
    await failed.view.start()
    await failed.view.stop()
    expect(failed.view.error()).toEqual({ reason: 'transcribe', error: failure })
    expect(onError).toHaveBeenCalledTimes(1)

    const empty = mount({
      transcribe: async () => '   ',
      onError,
      recorder: async () => createRecorder(),
    })
    await empty.view.start()
    await empty.view.stop()
    expect(empty.view.error()?.reason).toBe('empty')
  })

  it('没有录到声音时报告 no-audio 且不调用转写', async () => {
    const transcribe = vi.fn()
    const onError = vi.fn()
    const { view } = mount({
      transcribe,
      onError,
      recorder: async () => createRecorder(null),
    })

    await view.start()
    await view.stop()

    expect(view.error()?.reason).toBe('no-audio')
    expect(onError).toHaveBeenCalledTimes(1)
    expect(transcribe).not.toHaveBeenCalled()
    expect(view.status()).toBe('idle')
  })

  it('录音失败按 DOMException 归因权限与设备', async () => {
    const onError = vi.fn()
    const denied = mount({
      transcribe: vi.fn(),
      onError,
      recorder: () => Promise.reject(new DOMException('denied', 'NotAllowedError')),
    })
    await denied.view.start()
    expect(denied.view.status()).toBe('idle')
    expect(denied.view.error()?.reason).toBe('permission')

    const missing = mount({
      transcribe: vi.fn(),
      onError,
      recorder: () => Promise.reject(new DOMException('missing', 'NotFoundError')),
    })
    await missing.view.start()
    expect(missing.view.error()?.reason).toBe('device')
  })

  it('到达时长上限自动结束并回调 onLimit', async () => {
    vi.useFakeTimers()
    const transcribe = vi.fn(async () => 'done')
    const onLimit = vi.fn()
    const { view } = mount({
      transcribe,
      onLimit,
      maxDuration: 60,
      recorder: async () => createRecorder(),
    })

    await view.start()
    await vi.advanceTimersByTimeAsync(60_000)
    await flush()

    expect(onLimit).toHaveBeenCalledTimes(1)
    expect(transcribe).toHaveBeenCalledTimes(1)
    expect(view.status()).toBe('idle')
  })

  it('默认录音器用 MediaRecorder 编码，缺失时报告 unsupported', async () => {
    const original = window.MediaRecorder
    const tracks = [{ stop: vi.fn() }]
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => ({ getTracks: () => tracks })) },
    })

    class FakeRecorder {
      static isTypeSupported = (type: string) => type === 'audio/webm;codecs=opus'
      state = 'inactive'
      mimeType = 'audio/webm;codecs=opus'
      ondataavailable: ((event: { data: Blob }) => void) | null = null
      onstop: (() => void) | null = null
      start() {
        this.state = 'recording'
      }
      stop() {
        this.state = 'inactive'
        this.ondataavailable?.({ data: new Blob(['pcm'], { type: this.mimeType }) })
        this.onstop?.()
      }
    }
    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: FakeRecorder })

    const transcribe = vi.fn(async (_audio: Blob, _context: VoiceTranscribeContext) => 'ok')
    const { view } = mount({ transcribe })
    await view.start()
    await view.stop()

    expect(transcribe.mock.calls[0][0]).toBeInstanceOf(Blob)
    expect(transcribe.mock.calls[0][1].mimeType).toBe('audio/webm;codecs=opus')
    expect(tracks[0].stop).toHaveBeenCalled()

    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: undefined })
    const unsupported = mount({ transcribe })
    expect(unsupported.view.available).toBe(false)
    await unsupported.view.start()
    expect(unsupported.view.error()?.reason).toBe('unsupported')

    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: original })
  })

  it('非安全上下文禁用录音并报 insecure', async () => {
    const original = window.isSecureContext
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: false })

    const { view } = mount({ transcribe: vi.fn() })
    expect(view.available).toBe(false)
    await view.start()
    expect(view.error()?.reason).toBe('insecure')

    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: original })
  })
})