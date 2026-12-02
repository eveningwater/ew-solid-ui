import { isBrowser } from '@ew-color-picker/utils'
import { createSignal, onCleanup, type Accessor } from 'solid-js'

export type ReadAloudState = 'idle' | 'loading' | 'playing' | 'paused'

/** 朗读引擎：浏览器内置 Web Speech 或调用方提供的后端 TTS 适配器 / Reading engine: built-in Web Speech or a caller-provided backend TTS adapter */
export type ReadAloudEngine = 'web-speech' | 'adapter' | 'none'

/** 适配器返回的音频源：URL、Blob 或原始二进制 / Audio source returned by the adapter: URL, Blob or raw bytes */
export type ReadAloudSource = string | Blob | ArrayBuffer

export interface ReadAloudAdapterContext {
  /** 待朗读文本 / Text to read */
  text: string
  /** 停止或切换到新朗读时触发，交给 fetch 等能力中止请求 / Aborted on stop or a new reading; pass it to fetch and friends */
  signal: AbortSignal
  rate: number
  pitch: number
  volume: number
  /** 音色标识，由适配器自行解释 / Voice identifier, interpreted by the adapter */
  voice?: string
  lang?: string
}

/**
 * 后端 TTS 适配层：由调用方实现请求、鉴权与音频生成，
 * 只需返回播放地址、Blob 或二进制数据。
 * Backend TTS adapter: the caller owns request, auth and synthesis, and only
 * returns a playable URL, a Blob or raw bytes.
 */
export type ReadAloudAdapter = (
  context: ReadAloudAdapterContext,
) => ReadAloudSource | Promise<ReadAloudSource>

export interface UseReadAloudOptions {
  /** 朗读文本，支持访问器 / Text to read; accessors supported */
  text?: string | Accessor<string>
  /** 后端 TTS 适配器；提供后优先于 Web Speech / Backend TTS adapter; takes priority over Web Speech */
  adapter?: ReadAloudAdapter
  /** 语速，默认 1 / Speech rate, defaults to 1 */
  rate?: number
  /** 音调，默认 1 / Pitch, defaults to 1 */
  pitch?: number
  /** 音量，默认 1 / Volume, defaults to 1 */
  volume?: number
  /** Web Speech 音色名称或语音对象 / Web Speech voice name or voice object */
  voice?: string | SpeechSynthesisVoice
  /** Web Speech 语言，如 zh-CN / Web Speech language, e.g. zh-CN */
  lang?: string
  /** Web Speech 单段长度上限，默认 160；过长文本会按句拆分 / Max chunk length for Web Speech, defaults to 160; long text is split by sentence */
  chunkSize?: number
  /** 朗读自然结束 / Called when reading finishes naturally */
  onEnd?: () => void
  /** 朗读失败 / Called when reading fails */
  onError?: (error: Error) => void
}

export interface UseReadAloudReturn {
  /** 当前状态：idle / loading / playing / paused */
  state: Accessor<ReadAloudState>
  /** 实际使用的引擎 / Engine in use */
  engine: Accessor<ReadAloudEngine>
  /** 当前环境是否支持朗读（有适配器时恒为 true） / Whether reading is available (always true with an adapter) */
  supported: boolean
  loading: Accessor<boolean>
  playing: Accessor<boolean>
  paused: Accessor<boolean>
  /** 朗读进度 0–1（Web Speech 按字符，适配器按播放时长） / Progress 0–1 (chars for Web Speech, time for the adapter) */
  progress: Accessor<number>
  /** 最近一次失败信息 / Latest failure message */
  error: Accessor<string | null>
  /** 开始朗读，可临时覆盖文本 / Start reading, optionally overriding the text */
  speak: (text?: string) => Promise<void>
  pause: () => void
  resume: () => void
  stop: () => void
  /** idle 开始、playing 暂停、paused 继续 / Starts when idle, pauses when playing, resumes when paused */
  toggle: (text?: string) => void
}

/** 浏览器是否具备 Web Speech 朗读能力 / Whether the browser supports Web Speech */
const canUseWebSpeech = (): boolean =>
  isBrowser &&
  typeof window.speechSynthesis !== 'undefined' &&
  typeof window.SpeechSynthesisUtterance !== 'undefined'

/** 把长文本按句拆分，避免部分浏览器对超长 utterance 静默截断 / Split long text by sentence so browsers do not silently truncate long utterances */
function splitText(raw: string, size: number): string[] {
  const chunks: string[] = []
  const sentences = raw.match(/[^。！？!?；;\n]*[。！？!?；;\n]+|[^。！？!?；;\n]+/g) ?? [raw]
  let buffer = ''
  const flush = () => {
    if (buffer) chunks.push(buffer)
    buffer = ''
  }

  for (const sentence of sentences) {
    if (sentence.length >= size) {
      flush()
      for (let index = 0; index < sentence.length; index += size) {
        chunks.push(sentence.slice(index, index + size))
      }
      continue
    }
    if (buffer.length + sentence.length > size) flush()
    buffer += sentence
  }
  flush()

  return chunks.filter(chunk => chunk.trim().length > 0)
}

/**
 * 语音朗读：默认使用浏览器内置 Web Speech API，传入 adapter 后改为播放后端 TTS 音频。
 * 只维护状态与播放控制，不渲染任何 DOM。
 * Read aloud: uses the built-in Web Speech API by default, or plays backend TTS audio
 * when an adapter is provided. It owns state and playback control only, with no DOM.
 */
export function useReadAloud(options: UseReadAloudOptions = {}): UseReadAloudReturn {
  const [state, setState] = createSignal<ReadAloudState>('idle')
  const [progress, setProgress] = createSignal(0)
  const [error, setError] = createSignal<string | null>(null)

  const engine = (): ReadAloudEngine =>
    options.adapter ? 'adapter' : canUseWebSpeech() ? 'web-speech' : 'none'
  const supported = Boolean(options.adapter) || canUseWebSpeech()

  /** 每次朗读占一个序号，旧回调靠序号失效 / Each run gets a token so stale callbacks can be ignored */
  let run = 0
  let controller: AbortController | null = null
  let audio: HTMLAudioElement | null = null
  let objectUrl = ''

  const resolveText = () => {
    const text = options.text
    return typeof text === 'function' ? text() : (text ?? '')
  }

  const releaseAudio = () => {
    if (audio) {
      audio.onended = null
      audio.onerror = null
      audio.ontimeupdate = null
      audio.pause()
      audio.removeAttribute('src')
      audio = null
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
      objectUrl = ''
    }
  }

  const fail = (cause: unknown, fallback: string, at: number) => {
    if (at !== run) return
    const reason = cause instanceof Error ? cause : new Error(fallback)
    releaseAudio()
    setState('idle')
    setError(reason.message)
    options.onError?.(reason)
  }

  const stop = () => {
    run += 1
    controller?.abort()
    controller = null
    if (canUseWebSpeech()) window.speechSynthesis.cancel()
    releaseAudio()
    setState('idle')
    setProgress(0)
  }

  const resolveVoice = (): SpeechSynthesisVoice | null => {
    const voice = options.voice
    if (!voice) return null
    if (typeof voice !== 'string') return voice
    const voices = window.speechSynthesis.getVoices()
    return voices.find(item => item.name === voice || item.voiceURI === voice) ?? null
  }

  const speakWithWebSpeech = (content: string, at: number) => {
    const chunks = splitText(content, options.chunkSize ?? 160)
    if (!chunks.length) {
      fail(new Error('暂无可朗读的内容'), '暂无可朗读的内容', at)
      return
    }

    const total = content.length
    const starts: number[] = []
    let offset = 0
    for (const chunk of chunks) {
      starts.push(offset)
      offset += chunk.length
    }

    setState('playing')

    const speakChunk = (index: number) => {
      if (at !== run) return
      if (index >= chunks.length) {
        setProgress(1)
        setState('idle')
        options.onEnd?.()
        return
      }

      const utterance = new SpeechSynthesisUtterance(chunks[index])
      utterance.rate = options.rate ?? 1
      utterance.pitch = options.pitch ?? 1
      utterance.volume = options.volume ?? 1
      if (options.lang) utterance.lang = options.lang
      const voice = resolveVoice()
      if (voice) utterance.voice = voice

      utterance.onboundary = event => {
        if (at !== run) return
        const spoken = starts[index] + (event.charIndex ?? 0)
        setProgress(total ? Math.min(1, spoken / total) : 0)
      }
      utterance.onend = () => {
        if (at !== run) return
        setProgress(total ? Math.min(1, (starts[index] + chunks[index].length) / total) : 1)
        speakChunk(index + 1)
      }
      utterance.onerror = event => {
        if (at !== run) return
        if (event.error === 'interrupted' || event.error === 'canceled') return
        fail(new Error(`语音朗读失败（${event.error}）`), '语音朗读失败', at)
      }

      window.speechSynthesis.speak(utterance)
    }

    speakChunk(0)
  }

  const speakWithAdapter = async (content: string, at: number) => {
    const adapter = options.adapter
    if (!adapter) return

    setState('loading')
    const ac = new AbortController()
    controller = ac

    try {
      const source = await adapter({
        text: content,
        signal: ac.signal,
        rate: options.rate ?? 1,
        pitch: options.pitch ?? 1,
        volume: options.volume ?? 1,
        voice: typeof options.voice === 'string' ? options.voice : options.voice?.name,
        lang: options.lang,
      })
      if (at !== run || ac.signal.aborted) return

      let src: string
      if (typeof source === 'string') {
        src = source
      } else {
        const blob = source instanceof Blob ? source : new Blob([source], { type: 'audio/mpeg' })
        src = URL.createObjectURL(blob)
        objectUrl = src
      }

      const el = new Audio(src)
      audio = el
      el.onended = () => {
        if (at !== run) return
        releaseAudio()
        setProgress(1)
        setState('idle')
        options.onEnd?.()
      }
      el.ontimeupdate = () => {
        if (at !== run) return
        const { currentTime, duration } = el
        if (Number.isFinite(duration) && duration > 0) {
          setProgress(Math.min(1, currentTime / duration))
        }
      }
      el.onerror = () => fail(new Error('音频播放失败，请稍后重试'), '音频播放失败', at)

      await el.play()
      if (at !== run) return
      setState('playing')
    } catch (cause) {
      if (ac.signal.aborted || (cause instanceof Error && cause.name === 'AbortError')) return
      fail(cause, '语音生成失败，请稍后重试', at)
    } finally {
      if (controller === ac) controller = null
    }
  }

  const speak = async (text?: string) => {
    const content = (text ?? resolveText()).trim()
    stop()
    setError(null)
    const at = run

    if (!content) {
      fail(new Error('暂无可朗读的内容'), '暂无可朗读的内容', at)
      return
    }
    if (options.adapter) {
      await speakWithAdapter(content, at)
      return
    }
    if (canUseWebSpeech()) {
      speakWithWebSpeech(content, at)
      return
    }
    fail(new Error('当前浏览器不支持语音朗读'), '当前浏览器不支持语音朗读', at)
  }

  const pause = () => {
    if (state() !== 'playing') return
    if (options.adapter) {
      audio?.pause()
    } else if (canUseWebSpeech()) {
      window.speechSynthesis.pause()
    }
    setState('paused')
  }

  const resume = () => {
    if (state() !== 'paused') return
    if (options.adapter) {
      void audio?.play()
    } else if (canUseWebSpeech()) {
      window.speechSynthesis.resume()
    }
    setState('playing')
  }

  const toggle = (text?: string) => {
    const current = state()
    if (current === 'playing') pause()
    else if (current === 'paused') resume()
    else void speak(text)
  }

  onCleanup(stop)

  return {
    state,
    engine,
    supported,
    loading: () => state() === 'loading',
    playing: () => state() === 'playing',
    paused: () => state() === 'paused',
    progress,
    error,
    speak,
    pause,
    resume,
    stop,
    toggle,
  }
}