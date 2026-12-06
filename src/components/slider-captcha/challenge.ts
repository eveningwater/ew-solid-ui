import { canUseDOM } from '../../utils/dom'

export interface SliderCaptchaLocalOptions {
  /** 原图地址，组件会从图上抠出拼图块并在原位留下缺口 / Source image URL; the piece is cut out and a gap is left in place */
  src: string
  width: number
  height: number
  pieceSize: number
  /** 缺口左侧位置，不传则随机 / Gap left position; random when omitted */
  x?: number
  /** 缺口顶部位置，不传则随机 / Gap top position; random when omitted */
  y?: number
}

export interface SliderCaptchaLocalChallenge {
  background: string
  piece: string
  /** 缺口顶部位置，用于对齐拼图块的初始垂直位置 / Gap top position, used to align the piece's initial vertical position */
  targetY: number
  /** 缺口左侧位置 / Gap left position */
  x: number
}

/** 缺口与拼图块共用的圆角半径与内边距 / Corner radius and inner margin shared by the gap and the piece */
const RADIUS = 8
const MARGIN = 12

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('SliderCaptcha: image failed to load'))
    image.src = src
  })

const tracePath = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  radius: number,
) => {
  const r = Math.min(radius, size / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + size - r, y)
  ctx.arcTo(x + size, y, x + size, y + r, r)
  ctx.lineTo(x + size, y + size - r)
  ctx.arcTo(x + size, y + size, x + size - r, y + size, r)
  ctx.lineTo(x + r, y + size)
  ctx.arcTo(x, y + size, x, y + size - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

const randomBetween = (min: number, max: number) =>
  min >= max ? min : Math.round(min + Math.random() * (max - min))

/**
 * 从一张图生成滑块验证挑战：抠出拼图块，并在背景原位置留下缺口。
 * Build a slider-captcha challenge from a single image: cut out the piece and leave a gap where it was.
 * 适合没有后端出图的场景；需要严格校验时仍建议用 load 从服务端获取挑战。
 * Useful when no server-side image exists; for strict verification prefer loading the challenge from the server.
 */
export const createSliderCaptchaImage = async (
  options: SliderCaptchaLocalOptions,
): Promise<SliderCaptchaLocalChallenge> => {
  if (!canUseDOM()) throw new Error('SliderCaptcha: canvas is not available')
  const { src, width, height, pieceSize } = options
  const image = await loadImage(src)

  const background = document.createElement('canvas')
  background.width = width
  background.height = height
  const bgCtx = background.getContext('2d')
  if (!bgCtx) throw new Error('SliderCaptcha: canvas is not available')

  // 等比铺满画布 / Scale the image to cover the canvas
  const scale = Math.max(width / image.width, height / image.height)
  const drawWidth = image.width * scale
  const drawHeight = image.height * scale
  const offsetX = (width - drawWidth) / 2
  const offsetY = (height - drawHeight) / 2
  bgCtx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight)

  const maxX = width - pieceSize - MARGIN
  const maxY = height - pieceSize - MARGIN
  const x = options.x ?? randomBetween(MARGIN, Math.max(MARGIN, maxX))
  const y = options.y ?? randomBetween(MARGIN, Math.max(MARGIN, maxY))

  // 先抠出拼图块，再在背景上开缺口，避免取到缺口像素 / Cut out the piece before punching the gap so gap pixels are never sampled
  const piece = document.createElement('canvas')
  piece.width = pieceSize
  piece.height = pieceSize
  const pieceCtx = piece.getContext('2d')
  if (!pieceCtx) throw new Error('SliderCaptcha: canvas is not available')
  tracePath(pieceCtx, 0, 0, pieceSize, RADIUS)
  pieceCtx.clip()
  pieceCtx.drawImage(background, x, y, pieceSize, pieceSize, 0, 0, pieceSize, pieceSize)
  pieceCtx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
  pieceCtx.lineWidth = 2
  tracePath(pieceCtx, 1, 1, pieceSize - 2, RADIUS)
  pieceCtx.stroke()

  bgCtx.save()
  bgCtx.globalCompositeOperation = 'destination-out'
  tracePath(bgCtx, x, y, pieceSize, RADIUS)
  bgCtx.fill()
  bgCtx.restore()

  // 缺口叠一层暗色阴影，浅色背景上也能看清 / Shade the gap with a dark overlay so it stays visible on light backgrounds
  bgCtx.save()
  tracePath(bgCtx, x, y, pieceSize, RADIUS)
  bgCtx.fillStyle = 'rgba(0, 0, 0, 0.32)'
  bgCtx.fill()
  bgCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
  bgCtx.lineWidth = 2
  bgCtx.stroke()
  bgCtx.restore()

  return {
    background: background.toDataURL('image/png'),
    piece: piece.toDataURL('image/png'),
    targetY: y,
    x,
  }
}
