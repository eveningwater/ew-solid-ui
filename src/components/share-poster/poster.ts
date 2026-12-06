import { isFunction } from '@ew-color-picker/utils'
import { canUseDOM } from '../../utils/dom'

/** 海报配色，缺省时从 CSS 变量（--ew-*）读取，读不到用内置纸韵色 / Poster palette; read from --ew-* CSS variables and falls back to the built-in paper tones */
export interface PosterColors {
  ink: string
  inkSoft: string
  muted: string
  line: string
  paper: string
  card: string
  accent: string
  accentSoft: string
}

/** 海报内置文案（二维码卡），由组件按当前语言注入 / Built-in poster copy for the QR card, injected by the component in the active locale */
export interface SharePosterLabels {
  scan?: string
  scanHint?: string
}

export interface SharePosterOptions {
  title: string
  subtitle?: string
  description?: string
  tags?: string[]
  meta?: string
  brand?: string
  /** 品牌方标，默认取 brand 首字 / Brand mark; defaults to the first character of brand */
  brandMark?: string
  footer?: string
  copyright?: string
  /** 有值时绘制二维码卡 / Draws the QR card when provided */
  url?: string
  /** 画布宽度，默认 1080 / Canvas width, defaults to 1080 */
  width?: number
  /** 画布高度，默认 1440 / Canvas height, defaults to 1440 */
  height?: number
  /** 覆盖配色，不传则读 CSS 变量 / Color overrides; CSS variables are used when omitted */
  colors?: Partial<PosterColors>
  fontFamily?: string
  labels?: SharePosterLabels
}

const DEFAULT_WIDTH = 1080
const DEFAULT_HEIGHT = 1440
const PADDING = 80

const DEFAULT_COLORS: PosterColors = {
  ink: '#26221e',
  inkSoft: '#4a443e',
  muted: '#837a70',
  line: '#e7e1d6',
  paper: '#f6f2ea',
  card: '#fffdf8',
  accent: '#9a5b33',
  accentSoft: '#f3e6da',
}

const DEFAULT_LABELS: Required<SharePosterLabels> = {
  scan: 'Scan to open',
  scanHint: 'Long press or scan the QR code',
}

const SANS_FALLBACK = "'PingFang SC', 'Microsoft YaHei', sans-serif"
const SERIF_FALLBACK = "'Songti SC', 'Noto Serif SC', Georgia, serif"
const MONO_FALLBACK = "'SF Mono', Menlo, Consolas, monospace"

/** 读取 CSS 变量，非浏览器环境或变量为空时回退 / Read a CSS variable, falling back outside the browser or when the value is empty */
const cssVar = (name: string, fallback: string): string => {
  if (!canUseDOM()) return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

const resolveColors = (overrides?: Partial<PosterColors>): PosterColors => ({
  ink: overrides?.ink ?? cssVar('--ew-ink', DEFAULT_COLORS.ink),
  inkSoft: overrides?.inkSoft ?? cssVar('--ew-ink-soft', DEFAULT_COLORS.inkSoft),
  muted: overrides?.muted ?? cssVar('--ew-muted', DEFAULT_COLORS.muted),
  line: overrides?.line ?? cssVar('--ew-line', DEFAULT_COLORS.line),
  paper: overrides?.paper ?? cssVar('--ew-paper', DEFAULT_COLORS.paper),
  card: overrides?.card ?? cssVar('--ew-card', DEFAULT_COLORS.card),
  accent: overrides?.accent ?? cssVar('--ew-accent', DEFAULT_COLORS.accent),
  accentSoft: overrides?.accentSoft ?? cssVar('--ew-accent-soft', DEFAULT_COLORS.accentSoft),
})

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

/** 按字符换行，超出 maxLines 时最后一行补省略号 / Wrap text per character and ellipsize the last line beyond maxLines */
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const lines: string[] = []
  let line = ''
  for (const char of Array.from(text)) {
    if (char === '\n') {
      lines.push(line)
      line = ''
      continue
    }
    if (line && ctx.measureText(line + char).width > maxWidth) {
      lines.push(line)
      line = char
    } else {
      line += char
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines.filter(Boolean)

  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1)
  kept[maxLines - 1] = `${last}…`
  return kept
}

const ellipsize = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string => {
  if (ctx.measureText(text).width <= maxWidth) return text
  let out = ''
  for (const char of Array.from(text)) {
    if (ctx.measureText(`${out}${char}…`).width > maxWidth) break
    out += char
  }
  return `${out}…`
}

/** 给分享链接加来源参数，解析失败时原样返回 / Append source parameters to the share link; returns it untouched when parsing fails */
export function buildPosterLink(url: string): string {
  try {
    const parsed = new URL(url)
    parsed.hash = ''
    parsed.searchParams.set('from', 'poster')
    parsed.searchParams.set('utm_source', 'share')
    parsed.searchParams.set('utm_medium', 'poster')
    return parsed.toString()
  } catch {
    return url
  }
}

/** 由标题生成下载文件名：去掉非法字符，可选品牌前缀 / Build the download filename from the title: strip illegal characters, optional brand prefix */
export function posterFileName(title: string, prefix?: string): string {
  const safe = title.trim().replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 40)
  if (!safe) return 'poster.png'
  const lead = prefix?.trim()
  return lead ? `${lead}-${safe}.png` : `${safe}.png`
}

/** 二维码：同步模块 + 异步 import，绘制失败时退回占位区块 / QR code: sync module with async import, falling back to a placeholder block on failure */
const drawQrCode = async (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  colors: PosterColors,
  labels: Required<SharePosterLabels>,
  sans: string,
): Promise<void> => {
  try {
    const mod = await import('qrcode')
    const qr = (mod.default ?? mod).create(text, { errorCorrectionLevel: 'M' })
    const count = qr.modules.size
    const margin = 4
    const cell = Math.max(1, Math.floor(size / (count + margin * 2)))
    const drawn = cell * (count + margin * 2)
    const offsetX = x + Math.floor((size - drawn) / 2)
    const offsetY = y + Math.floor((size - drawn) / 2)

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(offsetX, offsetY, drawn, drawn)
    ctx.fillStyle = '#111111'
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (qr.modules.get(row, col)) {
          ctx.fillRect(
            offsetX + (col + margin) * cell,
            offsetY + (row + margin) * cell,
            cell,
            cell,
          )
        }
      }
    }
  } catch {
    ctx.fillStyle = colors.accentSoft
    ctx.fillRect(x, y, size, size)
    ctx.fillStyle = colors.muted
    ctx.font = `16px ${sans}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(labels.scan, x + size / 2, y + size / 2)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }
}

/**
 * 生成分享海报画布：纸张底色 + 主题色晕染、页眉品牌、标题 / 副标题 / 摘要、
 * Generate the share-poster canvas: paper tint with accent washes, brand header, title, subtitle and summary,
 * 标签 chips、元信息、二维码卡与页脚。非浏览器环境直接 reject。
 * tag chips, meta info, QR card and footer. Rejects outside the browser.
 */
export async function createPosterCanvas(options: SharePosterOptions): Promise<HTMLCanvasElement> {
  if (!canUseDOM()) throw new Error('createPosterCanvas requires a browser environment')

  const width = options.width ?? DEFAULT_WIDTH
  const height = options.height ?? DEFAULT_HEIGHT
  const padding = Math.round((PADDING * width) / DEFAULT_WIDTH)
  const contentWidth = width - padding * 2
  const right = width - padding

  const colors = resolveColors(options.colors)
  const sans = options.fontFamily ?? cssVar('--ew-font-sans', SANS_FALLBACK)
  const serif = cssVar('--ew-font-serif', SERIF_FALLBACK)
  const mono = MONO_FALLBACK
  const labels: Required<SharePosterLabels> = {
    scan: options.labels?.scan ?? DEFAULT_LABELS.scan,
    scanHint: options.labels?.scanHint ?? DEFAULT_LABELS.scanHint,
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable')

  /* ---------- 底色与晕染 / Base tint and accent washes ---------- */
  ctx.fillStyle = colors.paper
  ctx.fillRect(0, 0, width, height)
  ctx.save()
  ctx.globalAlpha = 0.06
  ctx.fillStyle = colors.accent
  ctx.beginPath()
  ctx.arc(width - padding, Math.round(height * 0.03), Math.round(width * 0.39), 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(Math.round(width * 0.05), height, Math.round(width * 0.28), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  /* ---------- 细边框 / Hairline border ---------- */
  const inset = Math.round((40 * width) / DEFAULT_WIDTH) + 0.5
  ctx.strokeStyle = colors.line
  ctx.lineWidth = 1
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2)

  /* ---------- 页眉：方标 + 品牌 / Header: mark square and brand ---------- */
  const brand = options.brand ?? ''
  const mark = options.brandMark ?? (brand ? Array.from(brand)[0] : '')
  let headerOffset = 0
  if (mark) {
    roundRect(ctx, padding, padding + 12, 46, 46, 10)
    ctx.fillStyle = colors.accent
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 24px ${serif}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(mark, padding + 23, padding + 35)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    headerOffset = 64
  }
  if (brand) {
    ctx.fillStyle = colors.ink
    ctx.font = `600 26px ${serif}`
    ctx.fillText(brand, padding + headerOffset, padding + 38)
  }

  /* ---------- 标题 / Title ---------- */
  const titleSize = Math.round((62 * width) / DEFAULT_WIDTH)
  const titleStep = Math.round(titleSize * 1.35)
  ctx.fillStyle = colors.ink
  ctx.font = `600 ${titleSize}px ${serif}`
  const titleLines = wrapText(ctx, options.title || '', contentWidth, 3)
  let baseline = padding + 206
  titleLines.forEach(line => {
    ctx.fillText(line, padding, baseline)
    baseline += titleStep
  })

  let cursor = baseline - titleStep + Math.round(titleStep * 0.55)

  /* ---------- 副标题 / Subtitle ---------- */
  if (options.subtitle) {
    ctx.fillStyle = colors.muted
    ctx.font = `24px ${sans}`
    for (const line of wrapText(ctx, options.subtitle, contentWidth, 2)) {
      ctx.fillText(line, padding, cursor)
      cursor += 38
    }
    cursor += 8
  }

  /* ---------- 分隔线 / Divider ---------- */
  ctx.fillStyle = colors.accent
  ctx.fillRect(padding, cursor, 64, 3)
  cursor += 52

  /* ---------- 摘要 / Summary ---------- */
  if (options.description) {
    ctx.fillStyle = colors.inkSoft
    ctx.font = `27px ${serif}`
    for (const line of wrapText(ctx, options.description, contentWidth, 4)) {
      ctx.fillText(line, padding, cursor)
      cursor += 48
    }
    cursor += 20
  }

  /* ---------- 标签 / Tags ---------- */
  const tags = (options.tags ?? []).slice(0, 4)
  if (tags.length) {
    ctx.font = `16px ${sans}`
    let x = padding
    const chipHeight = 32
    for (const tag of tags) {
      const label = `#${tag}`
      const chipWidth = Math.min(ctx.measureText(label).width + 28, 220)
      if (x + chipWidth > right) break
      roundRect(ctx, x, cursor - 22, chipWidth, chipHeight, 16)
      ctx.fillStyle = colors.accentSoft
      ctx.fill()
      ctx.fillStyle = colors.accent
      ctx.textBaseline = 'middle'
      ctx.fillText(ellipsize(ctx, label, chipWidth - 18), x + 14, cursor - 5)
      ctx.textBaseline = 'alphabetic'
      x += chipWidth + 10
    }
    cursor += 46
  }

  /* ---------- 元信息 / Meta info ---------- */
  if (options.meta) {
    ctx.fillStyle = colors.muted
    ctx.font = `17px ${sans}`
    ctx.fillText(ellipsize(ctx, options.meta, contentWidth), padding, cursor)
  }

  /* ---------- 二维码卡 / QR card ---------- */
  if (options.url) {
    const cardHeight = Math.round((250 * width) / DEFAULT_WIDTH)
    const cardY = height - padding - 160 - cardHeight
    roundRect(ctx, padding, cardY, contentWidth, cardHeight, 18)
    ctx.fillStyle = colors.card
    ctx.fill()
    ctx.strokeStyle = colors.line
    ctx.lineWidth = 1
    ctx.stroke()

    const qrSize = Math.round((178 * width) / DEFAULT_WIDTH)
    const link = buildPosterLink(options.url)
    await drawQrCode(ctx, link, padding + 32, cardY + 36, qrSize, colors, labels, sans)

    const textX = padding + 32 + qrSize + 30
    const textWidth = right - textX - 32
    ctx.fillStyle = colors.ink
    ctx.font = `600 30px ${serif}`
    ctx.fillText(labels.scan, textX, cardY + 88)

    ctx.fillStyle = colors.muted
    ctx.font = `18px ${sans}`
    ctx.fillText(ellipsize(ctx, labels.scanHint, textWidth), textX, cardY + 130)

    ctx.fillStyle = colors.inkSoft
    ctx.font = `15px ${mono}`
    ctx.fillText(ellipsize(ctx, link, textWidth), textX, cardY + 206)
  }

  /* ---------- 页脚 / Footer ---------- */
  const footerY = height - padding + 18
  ctx.fillStyle = colors.muted
  ctx.font = `14px ${sans}`
  if (options.footer) ctx.fillText(ellipsize(ctx, options.footer, contentWidth), padding, footerY)
  if (options.copyright) {
    ctx.textAlign = 'right'
    ctx.fillText(ellipsize(ctx, options.copyright, contentWidth), right, footerY)
    ctx.textAlign = 'left'
  }

  return canvas
}

/** 触发浏览器下载：优先 toBlob，缺失时退回 dataURL / Trigger a browser download via toBlob, falling back to a data URL */
export function downloadPoster(canvas: HTMLCanvasElement, filename: string): void {
  if (!canUseDOM()) return

  const trigger = (href: string) => {
    const link = document.createElement('a')
    link.href = href
    link.download = filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  if (isFunction(canvas.toBlob)) {
    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      trigger(url)
      URL.revokeObjectURL(url)
    }, 'image/png')
    return
  }
  trigger(canvas.toDataURL('image/png'))
}
