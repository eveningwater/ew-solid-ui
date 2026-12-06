import { canUseDOM } from '@ew-color-picker/utils'

export interface WebGLSupport {
  /** 是否支持 WebGL / Whether WebGL is available */
  supported: boolean
  /** 探测到的版本，优先 2 / Detected version, webgl2 first */
  version?: 1 | 2
  /** 不可用原因 / Why WebGL is unavailable */
  reason?: 'ssr' | 'unavailable'
  /** 最大纹理尺寸 / Maximum texture size */
  maxTextureSize?: number
  /** 最大 renderbuffer 尺寸 / Maximum renderbuffer size */
  maxRenderbufferSize?: number
  /** 最大 MSAA 采样数，仅 WebGL2 / Maximum MSAA samples, WebGL2 only */
  maxSamples?: number
  /** 最大各向异性过滤倍数 / Maximum anisotropy */
  maxAnisotropy?: number
  /** 是否支持浮点渲染目标 / Whether float render targets are supported */
  floatRenderTarget?: boolean
}

export interface WebGLSupportOptions {
  /** 自定义探测用 canvas / Custom canvas used for detection */
  canvas?: () => HTMLCanvasElement | undefined
}

/**
 * WebGL 能力探测：一次性的同步结果，优先 webgl2，其次 webgl，并读取关键上限。
 * 只释放内部临时创建的探测 canvas；调用方传入的 canvas 不会被 loseContext。
 * WebGL capability probe: a one-shot synchronous result, webgl2 first, then webgl, plus key limits.
 * Only the internally created probe canvas is released; a caller-provided canvas is never lost.
 */
export function createWebGLSupport(options: WebGLSupportOptions = {}): WebGLSupport {
  if (!canUseDOM()) return { supported: false, reason: 'ssr' }
  const provided = options.canvas?.()
  const canvas = provided ?? document.createElement('canvas')
  if (!canvas) return { supported: false, reason: 'unavailable' }

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null
  let version: 1 | 2 = 1
  try {
    gl = canvas.getContext('webgl2') as WebGL2RenderingContext | null
    if (gl) {
      version = 2
    } else {
      gl = canvas.getContext('webgl') as WebGLRenderingContext | null
    }
  } catch {
    // 部分环境取上下文会抛错，按不支持处理 / Some environments throw, treat as unsupported
    return { supported: false, reason: 'unavailable' }
  }
  if (!gl) return { supported: false, reason: 'unavailable' }

  const result: WebGLSupport = { supported: true, version }
  const param = (key: number | undefined) => {
    if (key === undefined || typeof gl!.getParameter !== 'function') return undefined
    try {
      const value = Number(gl!.getParameter(key))
      return Number.isFinite(value) ? value : undefined
    } catch {
      return undefined
    }
  }

  const maxTextureSize = param(gl.MAX_TEXTURE_SIZE)
  if (maxTextureSize !== undefined) result.maxTextureSize = maxTextureSize

  const maxRenderbufferSize = param(gl.MAX_RENDERBUFFER_SIZE)
  if (maxRenderbufferSize !== undefined) result.maxRenderbufferSize = maxRenderbufferSize

  if (version === 2) {
    const maxSamples = param((gl as WebGL2RenderingContext).MAX_SAMPLES)
    if (maxSamples !== undefined) result.maxSamples = maxSamples
  }

  if (typeof gl.getExtension === 'function') {
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic') as {
      MAX_TEXTURE_MAX_ANISOTROPY_EXT?: number
    } | null
    const maxAnisotropy = param(anisotropy?.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
    if (maxAnisotropy !== undefined) result.maxAnisotropy = maxAnisotropy

    result.floatRenderTarget = Boolean(
      gl.getExtension('EXT_color_buffer_float') ??
        gl.getExtension('EXT_color_buffer_half_float'),
    )
  }

  // 仅释放内部探测画布；调用方画布读完参数即可，不能丢上下文 / Only release the internal probe canvas
  if (!provided && typeof gl.getExtension === 'function') {
    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      // 扩展不可用时忽略 / Ignore when the extension is unavailable
    }
  }

  return result
}