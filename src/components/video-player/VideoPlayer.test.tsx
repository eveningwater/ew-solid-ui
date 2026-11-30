import { render } from '@solidjs/testing-library'
import { VideoPlayer } from './VideoPlayer'
import { createPlayer } from 'ew-video-player-pro'

const { createPlayerMock, instance } = vi.hoisted(() => {
  const video = document.createElement('video')
  const instance = {
    video,
    destroy: vi.fn(),
    addControl: vi.fn(),
    removeControl: vi.fn(),
    updateControl: vi.fn(),
  }
  return { createPlayerMock: vi.fn(() => instance), instance }
})

vi.mock('ew-video-player-pro', () => ({ createPlayer: createPlayerMock }))

const SRC = 'https://example.com/demo.mp4'
const POSTER = 'https://example.com/poster.jpg'

describe('VideoPlayer', () => {
  beforeEach(() => {
    createPlayerMock.mockClear()
    instance.destroy.mockClear()
    instance.video.poster = ''
  })

  it('渲染宿主容器并创建播放器实例', () => {
    const onReady = vi.fn()
    const { container } = render(() => (
      <VideoPlayer src={SRC} poster={POSTER} onReady={onReady} />
    ))
    const host = container.firstElementChild as HTMLElement

    expect(host.classList.contains('ew-video-player-host')).toBe(true)
    expect(createPlayerMock).toHaveBeenCalledTimes(1)
    const [mountTarget, options] = createPlayerMock.mock.calls[0] as unknown as [
      HTMLElement,
      Record<string, unknown>,
    ]
    expect(mountTarget).toBe(host)
    expect(options.src).toBe(SRC)
    expect(options.volume).toBe(0.7)
    expect(instance.video.poster).toBe(POSTER)
    expect(onReady).toHaveBeenCalledWith(instance)
  })

  it('传入基本 props 时同步给厂商选项', () => {
    render(() => (
      <VideoPlayer src={SRC} autoplay volume={0} fitMode="contain" seekStep={10} theme="dark" />
    ))

    const [, options] = createPlayerMock.mock.calls[0] as unknown as [
      HTMLElement,
      Record<string, unknown>,
    ]
    expect(options.autoplay).toBe(true)
    expect(options.volume).toBe(0)
    expect(options.fitMode).toBe('contain')
    expect(options.seekStep).toBe(10)
    expect(options.theme).toBe('dark')
  })

  it('customControls 在创建时传给厂商', () => {
    const control = { id: 'like', title: '收藏', label: '♡', onClick: vi.fn() }
    render(() => <VideoPlayer src={SRC} customControls={[control]} />)

    const [, options] = createPlayerMock.mock.calls[0] as unknown as [
      HTMLElement,
      Record<string, unknown>,
    ]
    expect(options.customControls).toEqual([control])
  })

  it('卸载时销毁播放器实例', () => {
    const { unmount } = render(() => <VideoPlayer src={SRC} />)
    unmount()
    expect(instance.destroy).toHaveBeenCalledTimes(1)
  })
})
