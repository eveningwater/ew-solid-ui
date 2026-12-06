import { canUseDOM } from '@ew-color-picker/utils'

export interface WebGLSupport {
  /** 是否支持 WebGL / Whether WebGL is available */
  supported: boolean
  /** 探测到的版本，优先 2 / Detected version, webgl2 first */
  version?: 1 | 2
  /** 不可用原因 / Why WebGL is unavailable */
  reason?: 'ssr' | 'unavailable'
}

export interface WebGLSupportOptions {
  /** 自定义探测用 canvas / Custom canvas used for detection */
  canvas?: () => HTMLCanvasElement | undefined
}

/**
 * WebGL 能力探测：一次性的同步结果，优先 webgl2，其次 webgl。
 * WebGL capability probe: a one-shot synchronous result, webgl2 first, then webgl.
 */
export function createWebGLSupport(options: WebGLSupportOptions = {}): WebGLSupport {
  if (!canUseDOM()) return { supported: false, reason: 'ssr' }
  const canvas = options.canvas?.() ?? document.createElement('canvas')
  if (!canvas) return { supported: false, reason: 'unavailable' }
  try {
    if (canvas.getContext('webgl2')) return { supported: true, version: 2 }
    if (canvas.getContext('webgl')) return { supported: true, version: 1 }
  } catch {
    // 部分环境取上下文会抛错，按不支持处理 / Some environments throw, treat as unsupported
    return { supported: false, reason: 'unavailable' }
  }
  return { supported: false, reason: 'unavailable' }
}