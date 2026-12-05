import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'
import { isBrowser } from '@ew-color-picker/utils'

export type VoiceInputStatus = 'idle' | 'recording' | 'transcribing'

/** 失败原因：不可用、权限、设备、录音、空结果与转写失败 / Failure reasons: unavailable, permission, device, recording, empty result and transcription */
export type VoiceInputErrorReason =
  | 'insecure'
  | 'unsupported'
  | 'permission'
  | 'device'
  | 'recording'
  | 'empty'
  | 'no-audio'
  | 'transcribe'

export interface VoiceInputError {
  reason: VoiceInputErrorReason
  error?: unknown
}

export interface VoiceTranscribeContext {
  /** 取消录音或开始新一轮时中止 / Aborted when cancelled or a new round starts */
  signal: AbortSignal
  /** 录音的 MIME，交给后端选择解码方式 / Recording MIME type for the backend decoder */
  mimeType: string
  /** 本次录音时长（秒） / Recording length in seconds */
  duration: number
}

/**
 * 转写适配层：调用方负责请求、鉴权与音频格式，只需返回文本。
 * Transcription adapter: the caller owns request, auth and audio format, and only returns text.
 */
export type VoiceTranscriber = (
  audio: Blob,
  context: VoiceTranscribeContext,
) => string | Promise<string>

export interface VoiceRecorder {
  /** 结束录音并返回音频；没有采到声音时返回空值 / Stop and return the audio, nothing when no voice was captured */
  stop: () => Promise<Blob | null>
  /** 放弃录音并释放麦克风，允许重复调用 / Discard the recording and release the mic, safe to call twice */
  cancel: () => void
  /** 频谱分析节点，用于绘制波形 / Analyser node for waveforms */
  analyser?: AnalyserNode | null
}

/**
 * 录音适配层：默认用 MediaRecorder，需要指定编码（如 16kHz WAV）时自行实现。
 * Recording adapter: MediaRecorder by default; implement your own when a specific
 * encoding is required (e.g. 16kHz WAV).
 */
export type VoiceRecorderFactory = () => Promise<VoiceRecorder>

export interface UseVoiceInputOptions {
  /** 转写适配器，必填 / Transcription adapter, required */
  transcribe: VoiceTranscriber
  /** 拿到非空文本时回调 / Called with the trimmed text when it is not empty */
  onText?: (text: string, context: { duration: number }) => void
  /** 自定义录音实现，省略时用 MediaRecorder / Custom recorder; MediaRecorder by default */
  recorder?: VoiceRecorderFactory
  /** 单次录音时长上限，默认 120 秒 / Max recording length, defaults to 120s */
  maxDuration?: number
  /** 到达时长上限时回调，之后自动结束并转写 / Called at the limit, then the hook stops and transcribes */
  onLimit?: () => void
  onError?: (error: VoiceInputError) => void
}

export interface UseVoiceInputReturn {
  status: Accessor<VoiceInputStatus>
  /** 本次录音已录秒数，只在录音中递增 / Elapsed seconds, ticking only while recording */
  seconds: Accessor<number>
  /** 当前环境能否录音（提供 recorder 时恒为 true） / Whether recording is possible here (always true with a custom recorder) */
  available: boolean
  /** 最近一次非空转写结果 / Latest non-empty transcription */
  result: Accessor<string | null>
  error: Accessor<VoiceInputError | null>
  /** 开始录音 / Start recording */
  start: () => Promise<void>
  /** 结束录音并转写 / Stop recording and transcribe */
  stop: () => Promise<void>
  /** 放弃录音或取消转写 / Discard the recording or cancel the transcription */
  cancel: () => void
  /** idle 开始、recording 结束、transcribing 取消 / Starts when idle, stops when recording, cancels when transcribing */
  toggle: () => void
  /** 当前录音的频谱分析节点，未录音时为 null / Analyser of the active recording, null when idle */
  getAnalyser: () => AnalyserNode | null
}

const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
]

const isSecure = () => !isBrowser || window.isSecureContext !== false

const hasMediaApi = () =>
  isBrowser &&
  typeof navigator !== 'undefined' &&
  !!navigator.mediaDevices?.getUserMedia &&
  typeof MediaRecorder !== 'undefined'

const pickMimeType = () => {
  if (typeof MediaRecorder === 'undefined') return undefined
  return PREFERRED_MIME_TYPES.find(type => MediaRecorder.isTypeSupported?.(type))
}

/** 默认录音：MediaRecorder 编码，按 PREFERRED_MIME_TYPES 选一个可用编码 / Default recorder: MediaRecorder with the first supported preferred codec */
const createMediaRecorder: VoiceRecorderFactory = async () => {
  if (!hasMediaApi()) throw new Error('当前环境不支持录音')
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
  })
  const mimeType = pickMimeType()
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
  const chunks: Blob[] = []
  recorder.ondataavailable = event => {
    if (event.data?.size) chunks.push(event.data)
  }

  let context: AudioContext | undefined
  let analyser: AnalyserNode | null = null
  let source: MediaStreamAudioSourceNode | undefined
  try {
    if (typeof window.AudioContext !== 'undefined') {
      context = new window.AudioContext()
      source = context.createMediaStreamSource(stream)
      analyser = context.createAnalyser()
      analyser.fftSize = 512
      analyser.smoothingTimeConstant = 0.2
      source.connect(analyser)
    }
  } catch {
    analyser = null
  }

  let released = false
  const release = () => {
    if (released) return
    released = true
    try {
      source?.disconnect()
    } catch {
      // 节点可能尚未连上 / The node may not be connected yet
    }
    try {
      analyser?.disconnect()
    } catch {
      // 忽略单节点释放失败 / Ignore failures of a single node
    }
    stream.getTracks().forEach(track => track.stop())
    void context?.close().catch(() => {})
  }

  recorder.start()

  return {
    analyser,
    cancel: () => {
      try {
        if (recorder.state !== 'inactive') recorder.stop()
      } catch {
        // 已停止时忽略 / Ignore when already stopped
      }
      release()
    },
    stop: () =>
      new Promise<Blob | null>(resolve => {
        const finish = () => {
          release()
          resolve(
            chunks.length
              ? new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' })
              : null,
          )
        }
        if (recorder.state === 'inactive') {
          finish()
          return
        }
        recorder.onstop = finish
        try {
          recorder.stop()
        } catch {
          finish()
        }
      }),
  }
}

const describeRecorderError = (cause: unknown): VoiceInputErrorReason => {
  const name = (cause as { name?: string } | null | undefined)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'permission'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'device'
  if (name === 'NotSupportedError') return 'unsupported'
  return 'recording'
}

/**
 * 语音输入（oneshot）：点击开始录音，再次点击结束并转写，结果交给 onText。
 * 录音与转写都走适配层，权限、设备、超时与取消由 hook 统一处理。
 * One-shot voice input: start recording, tap again to stop and transcribe, then hand the
 * text to onText. Recording and transcription are adapters; permission, device errors,
 * time limits and cancellation are handled here.
 */
export function useVoiceInput(options: UseVoiceInputOptions): UseVoiceInputReturn {
  const [status, setStatus] = createSignal<VoiceInputStatus>('idle')
  const [seconds, setSeconds] = createSignal(0)
  const [result, setResult] = createSignal<string | null>(null)
  const [error, setError] = createSignal<VoiceInputError | null>(null)
  const available = isBrowser && (!!options.recorder || (isSecure() && hasMediaApi()))
  const maxDuration = () => options.maxDuration ?? 120

  let recorder: VoiceRecorder | null = null
  let controller: AbortController | null = null
  let operation = 0
  let limitTimer: ReturnType<typeof setTimeout> | undefined

  const fail = (reason: VoiceInputErrorReason, cause?: unknown) => {
    const failure: VoiceInputError = { reason, error: cause }
    setError(failure)
    options.onError?.(failure)
  }

  const clearLimit = () => {
    if (limitTimer !== undefined) {
      clearTimeout(limitTimer)
      limitTimer = undefined
    }
  }

  const release = () => {
    operation++
    clearLimit()
    recorder?.cancel()
    recorder = null
    controller?.abort()
    controller = null
  }

  const cancel = () => {
    release()
    setStatus('idle')
  }

  const stop = async () => {
    const current = recorder
    if (!current) {
      // 仍在等待麦克风授权时也允许取消；迟到的录音对象会立即释放 / Cancel while the permission prompt is open; a late recorder is released immediately
      cancel()
      return
    }
    const currentOperation = operation
    clearLimit()
    recorder = null
    const duration = seconds()
    let nextController: AbortController | null = null
    try {
      let audio: Blob | null
      try {
        audio = await current.stop()
      } finally {
        current.cancel()
      }
      if (operation !== currentOperation) return
      // 没录到声音（设备无输入或只有静音）时给出明确反馈，而不是静默回到 idle / Report explicitly when nothing was captured (no input or silence only) instead of silently returning to idle
      if (!audio) {
        fail('no-audio')
        return
      }
      nextController = new AbortController()
      controller = nextController
      setStatus('transcribing')
      const text = await options.transcribe(audio, {
        signal: nextController.signal,
        mimeType: audio.type,
        duration,
      })
      if (nextController.signal.aborted || operation !== currentOperation) return
      const trimmed = text.trim()
      if (trimmed) {
        setResult(trimmed)
        options.onText?.(trimmed, { duration })
      } else {
        fail('empty')
      }
    } catch (cause) {
      if (operation === currentOperation && !nextController?.signal.aborted) {
        fail('transcribe', cause)
      }
    } finally {
      if (operation === currentOperation) {
        controller = null
        setStatus('idle')
      }
    }
  }

  const start = async () => {
    if (status() !== 'idle') return
    if (!available) {
      fail(isSecure() ? 'unsupported' : 'insecure')
      return
    }
    const currentOperation = ++operation
    setStatus('recording')
    setSeconds(0)
    setError(null)
    try {
      const next = await (options.recorder ?? createMediaRecorder)()
      if (operation !== currentOperation) {
        next.cancel()
        return
      }
      recorder = next
      limitTimer = setTimeout(() => {
        options.onLimit?.()
        void stop()
      }, maxDuration() * 1000)
    } catch (cause) {
      if (operation === currentOperation) {
        setStatus('idle')
        fail(describeRecorderError(cause), cause)
      }
    }
  }

  const toggle = () => {
    if (status() === 'recording') {
      void stop()
      return
    }
    if (status() === 'transcribing') {
      cancel()
      return
    }
    void start()
  }

  createEffect(() => {
    if (status() !== 'recording') return
    const startedAt = Date.now()
    setSeconds(0)
    // 半秒刷新一次，让显示的秒数与实际录音时长保持一致 / Refresh every 500ms so the counter matches the real length
    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000))
    }, 500)
    onCleanup(() => clearInterval(timer))
  })

  onCleanup(release)

  return {
    status,
    seconds,
    available,
    result,
    error,
    start,
    stop,
    cancel,
    toggle,
    getAnalyser: () => recorder?.analyser ?? null,
  }
}