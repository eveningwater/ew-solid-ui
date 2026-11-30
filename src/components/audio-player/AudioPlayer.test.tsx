import { render } from '@solidjs/testing-library'
import { AudioPlayer } from './AudioPlayer'
import { createAudioPlayer } from 'ew-audio-player'

const { createAudioPlayerMock, instance } = vi.hoisted(() => {
  const audio = document.createElement('audio')
  const instance = {
    audio,
    destroy: vi.fn(),
    setMode: vi.fn(),
  }
  return { createAudioPlayerMock: vi.fn(() => instance), instance }
})

vi.mock('ew-audio-player', () => ({ createAudioPlayer: createAudioPlayerMock }))

const TRACKS = [
  { name: '第一首', src: 'https://example.com/a.mp3' },
  { name: '第二首', src: 'https://example.com/b.mp3' },
]

describe('AudioPlayer', () => {
  beforeEach(() => {
    createAudioPlayerMock.mockClear()
    instance.destroy.mockClear()
    instance.setMode.mockClear()
    instance.audio.volume = 1
  })

  it('渲染宿主容器并把 tracks 传给厂商', () => {
    const onReady = vi.fn()
    const { container } = render(() => <AudioPlayer tracks={TRACKS} onReady={onReady} />)
    const host = container.firstElementChild as HTMLElement

    expect(host.classList.contains('ew-audio-player-host')).toBe(true)
    expect(createAudioPlayerMock).toHaveBeenCalledTimes(1)
    const [mountTarget, options] = createAudioPlayerMock.mock.calls[0] as unknown as [
      HTMLElement,
      Record<string, unknown>,
    ]
    expect(mountTarget).toBe(host)
    expect(options.tracks).toEqual(TRACKS)
    expect(options.volume).toBe(0.7)
    expect(onReady).toHaveBeenCalledWith(instance)
  })

  it('透传 autoplay / lrc / mode', () => {
    render(() => (
      <AudioPlayer
        tracks={TRACKS}
        autoplay
        lrc="[00:01.00]第一句"
        mode="random"
        volume={0.3}
      />
    ))

    const [, options] = createAudioPlayerMock.mock.calls[0] as unknown as [
      HTMLElement,
      Record<string, unknown>,
    ]
    expect(options.autoplay).toBe(true)
    expect(options.lrc).toBe('[00:01.00]第一句')
    expect(options.mode).toBe('random')
    expect(instance.audio.volume).toBe(0.3)
  })

  it('卸载时销毁播放器实例', () => {
    const { unmount } = render(() => <AudioPlayer tracks={TRACKS} />)
    unmount()
    expect(instance.destroy).toHaveBeenCalledTimes(1)
  })
})
