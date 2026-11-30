import { createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { cn } from './utils/cn'
import type { BackgroundBaseProps } from './AuroraBackground'

export interface ParticleFieldProps extends BackgroundBaseProps {
  /** 粒子数量，默认按面积自适应（24-90） */
  count?: number
  /** 连线距离（px），默认 120 */
  linkDistance?: number
  /** 粒子速度，默认 0.32 */
  speed?: number
  /** 粒子与连线颜色，默认 var(--ew-accent) */
  color?: string
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
}

const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const toRgba = (color: string, alpha: number): string => {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())
  if (!match) return `rgba(154, 91, 51, ${alpha})`
  const hex = match[1]
  const full = hex.length === 3 ? hex.split('').map(char => char + char).join('') : hex
  const value = Number.parseInt(full, 16)
  return `rgba(${(value >> 16) & 0xff}, ${(value >> 8) & 0xff}, ${value & 0xff}, ${alpha})`
}

/** 粒子星网背景：canvas 粒子漂移 + 近距离连线，离屏/隐藏时自动暂停 */
export function ParticleField(props: ParticleFieldProps) {
  const [local] = splitProps(props, [
    'fixed',
    'opacity',
    'class',
    'count',
    'linkDistance',
    'speed',
    'color',
  ])
  const [host, setHost] = createSignal<HTMLDivElement>()
  const [canvas, setCanvas] = createSignal<HTMLCanvasElement>()

  onMount(() => {
    const hostEl = host()
    const canvasEl = canvas()
    if (!hostEl || !canvasEl) return

    const context = canvasEl.getContext('2d')
    if (!context) return

    const color =
      local.color ??
      getComputedStyle(hostEl).getPropertyValue('--ew-accent').trim() ??
      '#9a5b33'
    const linkDistance = local.linkDistance ?? 120
    const speed = local.speed ?? 0.32
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let width = 0
    let height = 0
    let particles: Particle[] = []
    let frame = 0
    let running = false

    const resize = () => {
      width = hostEl.clientWidth
      height = hostEl.clientHeight
      canvasEl.width = Math.max(1, Math.round(width * dpr))
      canvasEl.height = Math.max(1, Math.round(height * dpr))
      canvasEl.style.width = `${width}px`
      canvasEl.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const total = local.count ?? Math.max(24, Math.min(90, Math.round((width * height) / 18000)))
      particles = Array.from({ length: total }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
      }))
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const dot = toRgba(color, 0.55)
      const line = toRgba(color, 0.28)

      for (const particle of particles) {
        particle.x += particle.vx
        particle.y += particle.vy
        if (particle.x < 0 || particle.x > width) particle.vx *= -1
        if (particle.y < 0 || particle.y > height) particle.vy *= -1
        particle.x = Math.max(0, Math.min(width, particle.x))
        particle.y = Math.max(0, Math.min(height, particle.y))
      }

      context.lineWidth = 1
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const distance = Math.hypot(dx, dy)
          if (distance > linkDistance) continue
          context.strokeStyle = line
          context.globalAlpha = 1 - distance / linkDistance
          context.beginPath()
          context.moveTo(particles[i].x, particles[i].y)
          context.lineTo(particles[j].x, particles[j].y)
          context.stroke()
        }
      }

      context.globalAlpha = 1
      context.fillStyle = dot
      for (const particle of particles) {
        context.beginPath()
        context.arc(particle.x, particle.y, 1.6, 0, Math.PI * 2)
        context.fill()
      }
    }

    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }

    const start = () => {
      if (running || prefersReducedMotion()) return
      running = true
      frame = requestAnimationFrame(loop)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    resize()
    if (prefersReducedMotion()) draw()
    else start()

    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => {
        resize()
        if (!running) draw()
      })
      resizeObserver.observe(hostEl)
    }

    let visible = true
    let intersectionObserver: IntersectionObserver | undefined
    if (typeof IntersectionObserver === 'function') {
      intersectionObserver = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting)
        if (visible && !document.hidden) start()
        else stop()
      })
      intersectionObserver.observe(hostEl)
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else if (visible) start()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    onCleanup(() => {
      stop()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    })
  })

  return (
    <div
      ref={setHost}
      class={cn('ew-bg', 'ew-particle', local.fixed && 'ew-bg--fixed', local.class)}
      aria-hidden="true"
      style={{ opacity: String(local.opacity ?? 1) }}
    >
      <canvas ref={setCanvas} class="ew-particle__canvas" />
    </div>
  )
}
