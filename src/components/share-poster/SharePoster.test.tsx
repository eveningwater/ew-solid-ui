import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { SharePoster } from './SharePoster'
import {
  buildPosterLink,
  createPosterCanvas,
  downloadPoster,
  posterFileName,
} from './poster'

/** 当前环境是否真的能拿到 2D 上下文（happy-dom 默认没有 canvas 实现） */
const canvasSupported = (() => {
  if (typeof document === 'undefined') return false
  return Boolean(document.createElement('canvas').getContext('2d'))
})()

describe('poster 纯函数', () => {
  it('buildPosterLink 追加来源参数并去掉 hash', () => {
    const link = buildPosterLink('https://example.com/post/1?ref=a#top')
    const parsed = new URL(link)

    expect(parsed.hash).toBe('')
    expect(parsed.searchParams.get('ref')).toBe('a')
    expect(parsed.searchParams.get('from')).toBe('poster')
    expect(parsed.searchParams.get('utm_source')).toBe('share')
    expect(parsed.searchParams.get('utm_medium')).toBe('poster')
  })

  it('buildPosterLink 解析失败时原样返回', () => {
    expect(buildPosterLink('/relative/path')).toBe('/relative/path')
  })

  it('posterFileName 清理非法字符并支持品牌前缀', () => {
    expect(posterFileName('组件库: 如何保持风格*一致?', 'EW')).toBe('EW-组件库如何保持风格一致.png')
    expect(posterFileName('Share poster')).toBe('Shareposter.png')
    expect(posterFileName('   ')).toBe('poster.png')
  })
})

describe('SharePoster', () => {
  it('默认触发器使用内置文案', () => {
    const { getByRole } = render(() => <SharePoster title="Component library" />)

    expect(getByRole('button', { name: '生成分享海报' })).toBeTruthy()
  })

  it('自定义 trigger 时不再渲染默认按钮', () => {
    const { getByText, queryByRole } = render(() => (
      <SharePoster
        title="Component library"
        trigger={generate => <button onClick={generate}>导出海报</button>}
      />
    ))

    expect(getByText('导出海报')).toBeTruthy()
    expect(queryByRole('button', { name: '生成分享海报' })).toBeNull()
  })
})

describe.skipIf(canvasSupported)('SharePoster（无 canvas 实现的环境）', () => {
  it('生成失败时通过 onError 回传错误，展示失败文案且不打开预览层', async () => {
    const onError = vi.fn()
    const { getByRole, getByText, queryByRole } = render(() => (
      <SharePoster title="Component library" onError={onError} />
    ))

    fireEvent.click(getByRole('button', { name: '生成分享海报' }))
    await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(1))
    expect(getByText('海报生成失败')).toBeTruthy()
    expect(queryByRole('dialog')).toBeNull()
  })
})

describe.skipIf(!canvasSupported)('SharePoster（支持 canvas 的环境）', () => {
  it('createPosterCanvas 生成默认尺寸的海报', async () => {
    const canvas = await createPosterCanvas({ title: 'Poster', url: 'https://example.com/p' })
    expect(canvas.width).toBe(1080)
    expect(canvas.height).toBe(1440)
    expect(canvas.getContext('2d')).toBeTruthy()
  })

  it('点击触发器后打开预览层并支持下载', async () => {
    const onGenerated = vi.fn()
    const { getByRole } = render(() => (
      <SharePoster title="Poster" brand="EW" onGenerated={onGenerated} />
    ))

    fireEvent.click(getByRole('button', { name: '生成分享海报' }))
    await vi.waitFor(() => expect(getByRole('dialog')).toBeTruthy())
    expect(onGenerated).toHaveBeenCalledTimes(1)

    const canvas = onGenerated.mock.calls[0][0] as HTMLCanvasElement
    expect(() => downloadPoster(canvas, posterFileName('Poster', 'EW'))).not.toThrow()
  })
})
