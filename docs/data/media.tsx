import { For, createSignal } from 'solid-js'
import { AudioPlayer, Button, Text, VideoPlayer, toast } from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

const VIDEO_SRC = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
// 示例音频：Bob A. Feldman《Camp Wellington》，CC0 1.0，随文档本地托管
const AUDIO_SRC = 'audio/camp-wellington.mp3'

// 歌词时间轴按人声分段校准（与音频逐句对齐）
const CAMP_LRC = `[00:00.00]Oh, welcome to the camp,
[00:03.69]Camp Wellington
[00:06.00]Yes, welcome to the camp,
[00:09.12]Camp Wellington
[00:11.00]You'll find joy wherever you go
[00:15.00]At the camp that's called our
[00:19.61]Camp Wellington
[00:22.00]The counselors are all friendly at
[00:25.47]Camp Wellington
[00:27.00]The counselors are all friendly at
[00:30.47]Camp Wellington
[00:32.00]You'll find love wherever you go
[00:36.00]In the camp that's called our
[00:40.61]Camp Wellington
[00:43.00]Too bad your job ain't like Camp Wellington
[00:47.00]But instead like a joyless cage
[00:54.00]Too bad oligarchs have ruined it all
[00:58.00]For campers when they start to age
[01:04.00]There's swimming in the lake at
[01:07.37]Camp Wellington
[01:09.00]There's swimming in the lake at
[01:12.37]Camp Wellington
[01:14.00]You'll find beauty wherever you go
[01:18.00]In the camp that's called our
[01:23.27]Camp Wellington
[01:26.00]The food is free and healthy at
[01:29.37]Camp Wellington
[01:31.00]The food is free and healthy at
[01:33.70]Camp Wellington
[01:35.00]You'll find wellness wherever you go
[01:39.00]In the camp that's called our
[01:43.61]Camp Wellington
[01:46.00]Too bad your job ain't like Camp Wellington
[01:50.00]But instead like a joyless cage
[01:57.00]Too bad oligarchs have ruined it all
[02:01.00]For campers when they start to age
[02:07.00]Yes, welcome to the camp,
[02:10.12]Camp Wellington
[02:12.00]Oh, welcome to the camp,
[02:14.46]Camp Wellington
[02:16.00]You'll find joy wherever you go
[02:20.00]In the camp that's called our
[02:23.95]Camp Wellington`

function VideoDemo() {
  const t = useDocT()
  const [time, setTime] = createSignal('')

  return (
    <div class="doc-col">
      <div style={{ 'max-width': '640px' }}>
        <VideoPlayer
          src={VIDEO_SRC}
          volume={0.7}
          onTimeUpdate={(current, duration) => setTime(`${current.toFixed(1)}s / ${duration.toFixed(1)}s`)}
          customControls={[
            {
              id: 'like',
              title: t('Save to favorites', '收藏'),
              label: '♡',
              onClick: () => toast.info(t('Saved to favorites', '已收藏')),
            },
          ]}
        />
      </div>
      <Text type="secondary">{time()}</Text>
    </div>
  )
}

function VideoAutoplayDemo() {
  const t = useDocT()
  const [status, setStatus] = createSignal(t('Waiting to play', '等待播放'))

  return (
    <div class="doc-col" style={{ 'max-width': '640px' }}>
      <VideoPlayer
        src={VIDEO_SRC}
        autoplay
        volume={0}
        fitMode="contain"
        seekStep={10}
        seekStepLarge={30}
        onPlay={() => setStatus(t('Playing (muted)', '播放中（静音）'))}
        onPause={() => setStatus(t('Paused', '已暂停'))}
      />
      <div class="doc-row">
        <Text type="secondary">
          {t('Current status:', '当前状态：')} {status()}
        </Text>
        <Text type="secondary">
          {t('Arrow keys ±10s, Shift + arrow keys ±30s', '方向键 ±10s，Shift + 方向键 ±30s')}
        </Text>
      </div>
      <div class="doc-note">
        {t(
          'When the browser blocks autoplay in unmuted scenarios the vendor falls back to muted; fitMode="contain" keeps the full frame without changing the video ratio.',
          'autoplay 在有声场景被浏览器拦截时由厂商静音兜底；fitMode="contain" 保持完整画面，不改动视频比例。',
        )}
      </div>
    </div>
  )
}

function VideoCustomControlDemo() {
  const t = useDocT()
  const [liked, setLiked] = createSignal(false)
  const [showShare, setShowShare] = createSignal(true)
  const [lastAction, setLastAction] = createSignal(t('No actions yet', '还没有操作'))

  return (
    <div class="doc-col" style={{ 'max-width': '640px' }}>
      <VideoPlayer
        src={VIDEO_SRC}
        volume={0.4}
        customControls={[
          {
            id: 'like',
            title: liked() ? t('Remove from favorites', '取消收藏') : t('Save to favorites', '收藏'),
            label: liked() ? '♥' : '♡',
            active: liked(),
            onClick: () => {
              setLiked(!liked())
              setLastAction(
                liked() ? t('Saved to favorites', '已收藏') : t('Removed from favorites', '已取消收藏'),
              )
            },
          },
          {
            id: 'share',
            title: t('Share', '分享'),
            label: '⤴',
            visible: showShare(),
            onClick: () => setLastAction(t('Playback link copied', '已复制播放链接')),
          },
        ]}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setShowShare(!showShare())}>
          {showShare() ? t('Hide share button', '隐藏分享按钮') : t('Show share button', '显示分享按钮')}
        </Button>
        <Text type="secondary">{lastAction()}</Text>
      </div>
      <div class="doc-note">
        {t(
          'customControls changes are synced incrementally by the vendor: active toggles the selected state and visible controls display, without rebuilding the player or interrupting playback.',
          'customControls 变化时走厂商的增量同步：active 切换选中态、visible 控制显隐，都不会重建播放器打断播放。',
        )}
      </div>
    </div>
  )
}

function AudioDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '560px' }}>
      <AudioPlayer
        mode="cycle"
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC, lrc: CAMP_LRC }]}
      />
      <Text type="secondary">
        {t(
          'Demo audio: Bob A. Feldman — "Camp Wellington", contributed to the public domain under CC0 1.0; the lyric timeline is aligned line by line with the vocals.',
          '示例音频：Bob A. Feldman《Camp Wellington》，CC0 1.0 公共领域贡献，歌词时间轴按人声逐句校准。',
        )}
      </Text>
    </div>
  )
}

/* ---------------- AudioPlayer ---------------- */

function AudioPlayerNoLyricsDemo() {
  const t = useDocT()
  const [playing, setPlaying] = createSignal(false)

  return (
    <div class="doc-col" style={{ 'max-width': '520px' }}>
      <AudioPlayer
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC }]}
        mode="once"
        volume={0.5}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <Text type="secondary">
        {playing()
          ? t('Playing, repeating the single track (mode="once")', '播放中，单曲循环（mode="once"）')
          : t(
              'Not playing: the lyrics area hides automatically when lrc is omitted',
              '未播放：不传 lrc 时歌词区自动隐藏',
            )}
      </Text>
      <div class="doc-note">
        {t(
          'Without lyrics the vendor does not render the lyrics panel, keeping only the cover, progress, volume and mode switching.',
          '曲目没有歌词时厂商不渲染歌词面板，只保留封面、进度、音量与循环切换。',
        )}
      </div>
    </div>
  )
}

function AudioPlayerModeDemo() {
  const t = useDocT()
  const modes = () =>
    [
      { value: 'cycle', label: t('Repeat playlist', '列表循环') },
      { value: 'once', label: t('Repeat one', '单曲循环') },
      { value: 'random', label: t('Shuffle', '随机播放') },
    ] as const
  const [mode, setMode] = createSignal<'cycle' | 'once' | 'random'>('cycle')
  const [playing, setPlaying] = createSignal(false)
  const [trackLog, setTrackLog] = createSignal(t('No track change yet', '尚未触发切歌'))

  return (
    <div class="doc-col" style={{ 'max-width': '560px' }}>
      <div class="doc-row">
        <For each={modes()}>
          {item => (
            <Button
              size="sm"
              variant={mode() === item.value ? 'primary' : 'default'}
              onClick={() => setMode(item.value)}
            >
              {item.label}
            </Button>
          )}
        </For>
      </div>
      <AudioPlayer
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC, lrc: CAMP_LRC }]}
        mode={mode()}
        volume={0.6}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTrackChange={(index, track) =>
          setTrackLog(
            t(`Track ${index + 1}: ${track.name}`, `第 ${index + 1} 首：${track.name}`),
          )
        }
      />
      <Text type="secondary">
        {playing() ? t('Playing', '播放中') : t('Not playing', '未播放')} · {t('Current mode', '当前模式')}{' '}
        {mode()} · {trackLog()}
      </Text>
      <div class="doc-note">
        {t(
          'Changing mode only calls the instance setMode, so the player is not rebuilt and playback progress is not interrupted.',
          'mode 变化只调用实例的 setMode，不会重建播放器，播放进度不会被打断。',
        )}
      </div>
    </div>
  )
}

export const mediaEntries: DocEntry[] = [
  {
    id: 'video-player',
    group: 'media',
    name: { zh: 'VideoPlayer 视频播放器', en: 'VideoPlayer' },
    desc: {
      zh: '封装 ew-video-player-pro：进度、音量、倍速、清晰度、全屏与自定义按钮，HLS 分包按需加载。',
      en: 'Wraps ew-video-player-pro: progress, volume, speed, qualities, fullscreen and custom controls; HLS is lazy-loaded.',
    },
    demo: () => <VideoDemo />,
    code: `import { VideoPlayer } from 'ew-solid-ui'

<VideoPlayer
  src="https://example.com/demo.mp4"
  poster="/cover.jpg"
  volume={0.7}
  qualities={[
    { label: '720P', src: '/demo-720.mp4' },
    { label: '1080P', src: '/demo-1080.mp4', default: true },
  ]}
  customControls={[{ id: 'like', title: 'Save to favorites', label: '♡', onClick: () => collect() }]}
  onTimeUpdate={(current, duration) => console.log(current, duration)}
/>`,
    demos: [
      {
        title: { zh: '静音自动播放与填充模式', en: 'Muted autoplay and fit mode' },
        desc: {
          zh: 'autoplay 配合 volume={0} 做静音自动播放，fitMode="contain" 保留完整画面；seekStep 调整方向键步长，播放状态通过 onPlay / onPause 回传。',
          en: 'autoplay with volume={0} plays muted; fitMode="contain" keeps the full frame; seekStep tunes arrow-key seeking and onPlay / onPause report state.',
        },
        demo: () => <VideoAutoplayDemo />,
        code: `import { createSignal } from 'solid-js'
import { Text, VideoPlayer } from 'ew-solid-ui'

const [status, setStatus] = createSignal('Waiting to play')

<VideoPlayer
  src="/demo.mp4"
  autoplay
  volume={0}
  fitMode="contain"
  seekStep={10}
  seekStepLarge={30}
  onPlay={() => setStatus('Playing (muted)')}
  onPause={() => setStatus('Paused')}
/>
<Text type="secondary">Current status: {status()}</Text>`,
      },
      {
        title: { zh: '自定义按钮的激活态与显隐', en: 'Custom control active state and visibility' },
        desc: {
          zh: 'customControls 支持 active 切换选中态、visible 控制显隐；改动时增量同步到厂商实例，不会重建播放器。',
          en: 'customControls supports active and visible; changes sync into the vendor instance instead of rebuilding the player.',
        },
        demo: () => <VideoCustomControlDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Text, VideoPlayer } from 'ew-solid-ui'

const [liked, setLiked] = createSignal(false)
const [showShare, setShowShare] = createSignal(true)
const [lastAction, setLastAction] = createSignal('No actions yet')

<VideoPlayer
  src="/demo.mp4"
  volume={0.4}
  customControls={[
    {
      id: 'like',
      title: liked() ? 'Remove from favorites' : 'Save to favorites',
      label: liked() ? '♥' : '♡',
      active: liked(),
      onClick: () => {
        setLiked(!liked())
        setLastAction(liked() ? 'Saved to favorites' : 'Removed from favorites')
      },
    },
    {
      id: 'share',
      title: 'Share',
      label: '⤴',
      visible: showShare(),
      onClick: () => setLastAction('Playback link copied'),
    },
  ]}
/>
<Button size="sm" onClick={() => setShowShare(!showShare())}>
  {showShare() ? 'Hide share button' : 'Show share button'}
</Button>
<Text type="secondary">{lastAction()}</Text>`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '视频地址，支持 .m3u8', en: 'Video source, .m3u8 supported' } },
      { name: 'poster', type: 'string', desc: { zh: '封面图', en: 'Poster image' } },
      { name: 'autoplay / volume', type: 'boolean / number', default: 'false / 0.7', desc: { zh: '自动播放与初始音量', en: 'Autoplay and initial volume' } },
      { name: 'fitMode', type: "'cover' | 'contain'", default: "'cover'", desc: { zh: '填充模式', en: 'Fit mode' } },
      { name: 'qualities', type: 'PlayerQuality[]', desc: { zh: '清晰度档位', en: 'Quality presets' } },
      { name: 'customControls', type: 'PlayerControl[]', desc: { zh: '扩展按钮，变化时增量同步', en: 'Extra controls synced in place' } },
      { name: 'protected / fetchAsBlob', type: 'boolean', default: 'false', desc: { zh: '弱保护：隐藏 src、阻止右键与下载', en: 'Weak protection: hide src, block context menu and download' } },
      { name: 'seekStep / seekStepLarge', type: 'number', default: '5 / 15', desc: { zh: '方向键快进秒数', en: 'Arrow-key seek seconds' } },
      { name: 'theme', type: 'string', default: "'blue'", desc: { zh: '厂商主题类名', en: 'Vendor theme class' } },
      { name: 'onReady / onTimeUpdate / onError', type: 'Callback', desc: { zh: '实例、进度与异常回调', en: 'Instance, progress and error callbacks' } },
    ],
  },
  {
    id: 'audio-player',
    group: 'media',
    name: { zh: 'AudioPlayer 音频播放器', en: 'AudioPlayer' },
    desc: {
      zh: '封装 ew-audio-player：播放列表、歌词、音量与循环/单曲/随机模式均由厂商渲染，事件桥接为 Solid 回调。示例为 CC0 歌曲，歌词逐句对齐。',
      en: 'Wraps ew-audio-player: playlist, lyrics, volume and cycle/once/random modes are rendered by the vendor. The demo uses a CC0 song with line-synced lyrics.',
    },
    demo: () => <AudioDemo />,
    code: `import { AudioPlayer } from 'ew-solid-ui'

<AudioPlayer
  tracks={[
    { name: 'Track one', src: '/a.mp3' },
    { name: 'Track two', src: '/b.mp3', lrc: '[00:01.00]First line of lyrics' },
  ]}
  mode="cycle"
  onTrackChange={(index, track) => console.log(index, track.name)}
/>`,
    demos: [
      {
        title: { zh: '无歌词单曲循环', en: 'Single track without lyrics' },
        desc: {
          zh: '不传 lrc 时厂商不渲染歌词面板，界面只留封面、进度、音量与模式按钮；mode="once" 为单曲循环。',
          en: 'Without lrc the vendor hides the lyrics panel, leaving cover, progress, volume and mode; mode="once" repeats one track.',
        },
        demo: () => <AudioPlayerNoLyricsDemo />,
        code: `import { createSignal } from 'solid-js'
import { AudioPlayer, Text } from 'ew-solid-ui'

const [playing, setPlaying] = createSignal(false)

<AudioPlayer
  tracks={[{ name: 'Camp Wellington', src: 'audio/camp-wellington.mp3' }]}
  mode="once"
  volume={0.5}
  onPlay={() => setPlaying(true)}
  onPause={() => setPlaying(false)}
/>
<Text type="secondary">{playing() ? 'Playing, repeating the single track' : 'Not playing: the lyrics area hides when lrc is omitted'}</Text>`,
      },
      {
        title: { zh: '切换播放模式与切歌回调', en: 'Switch play modes and track callback' },
        desc: {
          zh: 'mode 受控时只调用实例的 setMode，不会重建播放器；onTrackChange 在曲目切换后回传索引与曲目信息。',
          en: 'A controlled mode only calls the instance setMode, so playback is not interrupted; onTrackChange reports index and track.',
        },
        demo: () => <AudioPlayerModeDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { AudioPlayer, Button, Text } from 'ew-solid-ui'

const modes = [
  { value: 'cycle', label: 'Repeat playlist' },
  { value: 'once', label: 'Repeat one' },
  { value: 'random', label: 'Shuffle' },
] as const

const [mode, setMode] = createSignal<'cycle' | 'once' | 'random'>('cycle')
const [trackLog, setTrackLog] = createSignal('No track change yet')

<For each={modes}>
  {item => (
    <Button
      size="sm"
      variant={mode() === item.value ? 'primary' : 'default'}
      onClick={() => setMode(item.value)}
    >
      {item.label}
    </Button>
  )}
</For>

<AudioPlayer
  tracks={[
    {
      name: 'Camp Wellington',
      src: 'audio/camp-wellington.mp3',
      lrc: '[00:00.00]Oh, welcome to the camp,\\n[00:03.69]Camp Wellington',
    },
  ]}
  mode={mode()}
  volume={0.6}
  onTrackChange={(index, track) => setTrackLog(\`Track \${index + 1}: \${track.name}\`)}
/>
<Text type="secondary">Mode {mode()} · {trackLog()}</Text>`,
      },
    ],
    props: [
      { name: 'tracks', type: 'AudioTrack[]', desc: { zh: '{ name, src, lrc? }，至少一首', en: '{ name, src, lrc? }, at least one' } },
      { name: 'lrc', type: 'string', desc: { zh: '全局 LRC 文本，track.lrc 优先', en: 'Global LRC text; track.lrc wins' } },
      { name: 'volume / autoplay', type: 'number / boolean', default: '0.7 / false', desc: { zh: '音量与自动播放', en: 'Volume and autoplay' } },
      { name: 'mode', type: "'cycle' | 'once' | 'random'", default: "'cycle'", desc: { zh: '播放模式', en: 'Play mode' } },
      { name: 'onReady', type: '(player: AudioPlayerInstance | null) => void', desc: { zh: '拿到实例调用 play / next / select 等', en: 'Instance for play / next / select' } },
      { name: 'onPlay / onPause / onEnded', type: '() => void', desc: { zh: '播放事件', en: 'Playback events' } },
      { name: 'onTrackChange', type: '(index: number, track: AudioTrack) => void', desc: { zh: '切歌回调', en: 'Track change callback' } },
    ],
  },
]
