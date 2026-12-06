import { createSignal, onCleanup, type Accessor } from 'solid-js'
import { canUseDOM, clamp } from '@ew-color-picker/utils'

export type DeviceOrientationStatus = 'idle' | 'granted' | 'denied' | 'unsupported'

export interface DeviceOrientationValue {
  alpha: number
  beta: number
  gamma: number
}

export interface DeviceOrientationOptions {
  /** 平滑系数 0-1，1 表示不平滑，默认 0.2 / Damping between 0 and 1, 1 disables smoothing, defaults to 0.2 */
  damping?: number
}

export interface DeviceOrientationReturn {
  /** window 上是否存在 DeviceOrientationEvent / Whether DeviceOrientationEvent exists */
  supported: Accessor<boolean>
  /** 当前授权状态 / Current permission status */
  status: Accessor<DeviceOrientationStatus>
  /** 平滑后的朝向数据 / Smoothed orientation values */
  value: Accessor<DeviceOrientationValue>
  /** 申请权限并开始监听 / Request permission and start listening */
  request: () => Promise<void>
  /** 停止监听并回到 idle / Stop listening and return to idle */
  stop: () => void
}

type OrientationConstructor = {
  requestPermission?: () => Promise<string>
}

const readConstructor = () =>
  canUseDOM()
    ? (window as unknown as { DeviceOrientationEvent?: OrientationConstructor }).DeviceOrientationEvent
    : undefined

/**
 * 设备朝向：iOS 13+ 需先调用 requestPermission，Android 直接注册监听。
 * 采样值按 damping 做指数平滑，缺失字段按 0 处理。
 * Device orientation: iOS 13+ needs requestPermission first while Android listens directly.
 * Samples are exponentially smoothed by damping; missing fields fall back to 0.
 */
export function createDeviceOrientation(
  options: DeviceOrientationOptions = {},
): DeviceOrientationReturn {
  const supported = () => typeof readConstructor() !== 'undefined'
  const damping = clamp(options.damping ?? 0.2, 0, 1)
  const [status, setStatus] = createSignal<DeviceOrientationStatus>(
    supported() ? 'idle' : 'unsupported',
  )
  const [value, setValue] = createSignal<DeviceOrientationValue>({ alpha: 0, beta: 0, gamma: 0 })
  let listening = false

  const onOrientation = (event: Event) => {
    const source = event as DeviceOrientationEvent
    const alpha = source.alpha ?? 0
    const beta = source.beta ?? 0
    const gamma = source.gamma ?? 0
    const previous = value()
    setValue(
      damping >= 1
        ? { alpha, beta, gamma }
        : {
            // 前值 + (原始值 - 前值) * damping / previous + (raw - previous) * damping
            alpha: previous.alpha + (alpha - previous.alpha) * damping,
            beta: previous.beta + (beta - previous.beta) * damping,
            gamma: previous.gamma + (gamma - previous.gamma) * damping,
          },
    )
  }

  const stop = () => {
    if (canUseDOM() && listening) window.removeEventListener('deviceorientation', onOrientation)
    listening = false
    setStatus(supported() ? 'idle' : 'unsupported')
  }

  const request = async () => {
    if (!canUseDOM()) return
    const Constructor = readConstructor()
    if (!Constructor) {
      setStatus('unsupported')
      return
    }
    try {
      if (typeof Constructor.requestPermission === 'function') {
        const permission = await Constructor.requestPermission()
        if (permission !== 'granted') {
          setStatus('denied')
          return
        }
      }
      if (!listening) {
        window.addEventListener('deviceorientation', onOrientation)
        listening = true
      }
      setStatus('granted')
    } catch {
      setStatus('denied')
    }
  }

  onCleanup(() => {
    if (!canUseDOM() || !listening) return
    window.removeEventListener('deviceorientation', onOrientation)
    listening = false
  })

  return { supported, status, value, request, stop }
}