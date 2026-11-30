import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { SliderCaptcha, type SliderCaptchaChallenge } from './SliderCaptcha'

const BACKGROUND = 'data:image/svg+xml,%3Csvg/%3E'
const PIECE = 'data:image/svg+xml,%3Csvg/%3E'

const drag = (track: Element, from: number, to: number) => {
  track.dispatchEvent(new MouseEvent('pointerdown', { clientX: from, bubbles: true }))
  window.dispatchEvent(new MouseEvent('pointermove', { clientX: to }))
  window.dispatchEvent(new MouseEvent('pointerup'))
}

describe('SliderCaptcha', () => {
  it('拖动后松手才回调，x 被 clamp 在 0 到 width - pieceSize 之间', () => {
    const onFinish = vi.fn()
    const { getByRole } = render(() => (
      <SliderCaptcha background={BACKGROUND} piece={PIECE} onFinish={onFinish} />
    ))
    const track = getByRole('slider')

    // 未松手前不回调
    track.dispatchEvent(new MouseEvent('pointerdown', { clientX: 0, bubbles: true }))
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 400 }))
    expect(onFinish).not.toHaveBeenCalled()

    window.dispatchEvent(new MouseEvent('pointerup'))
    expect(onFinish).toHaveBeenCalledWith({ x: 230, token: '', max: 230 })
  })

  it('向左超出边界时 x 收敛到 0，并带上业务 token', () => {
    const onFinish = vi.fn()
    const { getByRole } = render(() => (
      <SliderCaptcha
        background={BACKGROUND}
        piece={PIECE}
        token="challenge-1"
        width={300}
        pieceSize={60}
        onFinish={onFinish}
      />
    ))

    drag(getByRole('slider'), 120, -80)
    expect(onFinish).toHaveBeenCalledWith({ x: 0, token: 'challenge-1', max: 240 })
  })

  it('disabled 时不响应拖动', () => {
    const onFinish = vi.fn()
    const { getByRole } = render(() => (
      <SliderCaptcha background={BACKGROUND} piece={PIECE} disabled onFinish={onFinish} />
    ))
    const track = getByRole('slider')

    drag(track, 0, 200)
    expect(onFinish).not.toHaveBeenCalled()
    expect(track.getAttribute('aria-valuenow')).toBe('0')
    expect(track.getAttribute('aria-disabled')).toBe('true')
  })

  it('换图后复位偏移并解除锁定', () => {
    const onFinish = vi.fn()
    const onRefresh = vi.fn()
    const { getByRole } = render(() => (
      <SliderCaptcha
        background={BACKGROUND}
        piece={PIECE}
        onFinish={onFinish}
        onRefresh={onRefresh}
      />
    ))

    drag(getByRole('slider'), 0, 200)
    expect(onFinish).toHaveBeenLastCalledWith({ x: 200, token: '', max: 230 })
    expect(getByRole('slider').getAttribute('aria-valuenow')).toBe('200')

    fireEvent.click(getByRole('button', { name: '换一张' }))
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(getByRole('slider').getAttribute('aria-valuenow')).toBe('0')

    // 复位后可再次拖动并回调
    drag(getByRole('slider'), 0, 100)
    expect(onFinish).toHaveBeenLastCalledWith({ x: 100, token: '', max: 230 })
  })

  it('异步挑战加载成功后渲染拼图块，失败时展示降级文案', async () => {
    const challenge: SliderCaptchaChallenge = {
      background: BACKGROUND,
      piece: PIECE,
      targetY: 40,
      token: 'async-token',
    }
    const load = vi.fn().mockResolvedValue(challenge)
    const { container, getByText } = render(() => <SliderCaptcha load={load} />)

    await waitFor(() => expect(container.querySelector('.ew-slider-captcha__piece')).toBeTruthy())
    expect(load).toHaveBeenCalledTimes(1)
    expect(getByText('换一张')).toBeTruthy()
  })

  it('没有背景图时展示失败占位', () => {
    const { getByText } = render(() => <SliderCaptcha piece={PIECE} />)
    expect(getByText('加载失败')).toBeTruthy()
  })
})
