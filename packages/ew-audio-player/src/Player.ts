/**
 * ew-audio-player —— 原生 HTML5 音乐播放器
 * 零依赖、TypeScript 实现
 *
 * 用法：
 *   HTML:   <div id="player-box"></div>          ← 只需一个容器
 *   JS:     import { createAudioPlayer } from 'ew-audio-player';
 *           const p = createAudioPlayer('#player-box', {
 *             tracks: [{ name: '歌曲名', src: '/demo.mp3', lrc: '[00:01.00]歌词' }],
 *             volume: 0.7, autoplay: false
 *           });
 *           p.play();  p.pause();  p.next();  p.destroy();
 */

import { bindSlider, ewAudioPlayerGetEle, formatTime, parseLrc, LrcLine } from "./util";

/** 曲目 */
export interface AudioTrack {
  /** 曲目名 */
  name: string;
  /** 音频地址 */
  src: string;
  /** 该曲目的 LRC 歌词文本（优先于全局 options.lrc） */
  lrc?: string;
}

/** 播放模式：cycle=列表循环 once=单曲循环 random=随机播放 */
export type PlayMode = "cycle" | "once" | "random";

export interface AudioPlayerOptions {
  /** 播放列表（至少 1 首） */
  tracks: AudioTrack[];
  /** 全局 LRC 歌词文本（单曲或歌词与曲目无关时使用；track.lrc 优先） */
  lrc?: string;
  /** 初始音量 0~1，默认 0.7 */
  volume?: number;
  /** 是否自动播放（有声被拦截时静默失败） */
  autoplay?: boolean;
  /** 初始播放模式，默认 'cycle' */
  mode?: PlayMode;
  /** 外层容器 className，默认 'ew-audio-player' */
  className?: string;
}

export interface AudioPlayerInstance {
  /** 外层 DOM 容器 */
  el: HTMLDivElement;
  /** 原生 <audio> 元素 */
  audio: HTMLAudioElement;
  play(): void;
  pause(): void;
  toggle(): void;
  next(): void;
  prev(): void;
  /** 切到指定曲目并播放 */
  select(index: number): void;
  /** 设置播放模式 */
  setMode(mode: PlayMode): void;
  /** 销毁播放器（移除 DOM + 停止播放） */
  destroy(): void;
}

/* 内联 SVG 图标（stroke/fill currentColor，随 CSS 变色） */
const ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM18 6l-8.5 6L18 18z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>',
  cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/></svg>',
  once: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/><text x="12" y="15" font-size="9" fill="currentColor" stroke="none" text-anchor="middle" font-weight="bold">1</text></svg>',
  random: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 5.5a9 9 0 010 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-5 5M17 9l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  headset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/></svg>',
};

const MODE_ORDER: PlayMode[] = ["cycle", "once", "random"];
const MODE_TEXT: Record<PlayMode, string> = { cycle: "列表循环", once: "单曲循环", random: "随机播放" };

export function createAudioPlayer(
  target: HTMLElement | string,
  options: AudioPlayerOptions
): AudioPlayerInstance | null {
  let container: HTMLElement;
  if (typeof target === "string") {
    const el = document.querySelector(target);
    if (!el) return null;
    container = el as HTMLElement;
  } else if (target instanceof HTMLElement) {
    container = target;
  } else {
    return null;
  }

  const opts: Required<Pick<AudioPlayerOptions, "volume" | "autoplay" | "mode" | "className">> & AudioPlayerOptions = {
    volume: 0.7,
    autoplay: false,
    mode: "cycle",
    className: "ew-audio-player",
    ...options,
  };
  const tracks = (opts.tracks || []).filter((t) => t && t.src);
  if (!tracks.length) return null;

  let index = 0;
  let mode: PlayMode = MODE_ORDER.includes(opts.mode) ? opts.mode : "cycle";
  let lyrics: LrcLine[] = [];
  let activeLine = -1;

  /* ---------- 构造 DOM ---------- */
  const box = document.createElement("div");
  box.className = opts.className;
  box.innerHTML = `
    <div class="ew-audio-player-info">
      <h4 class="ew-audio-player-title"></h4>
      <div class="ew-audio-player-time"><span class="ew-audio-player-real-time">00:00</span> / <span class="ew-audio-player-total-time">00:00</span></div>
      <div class="ew-audio-player-progress"><div class="ew-audio-player-progress-bar"></div></div>
    </div>
    <div class="ew-audio-player-main">
      <div class="ew-audio-player-left">
        <div class="ew-audio-player-cover" title="播放/暂停">${ICONS.headset}</div>
        <div class="ew-audio-player-nav">
          <a class="ew-audio-player-btn ew-audio-player-prev" title="上一曲">${ICONS.prev}</a>
          <a class="ew-audio-player-btn ew-audio-player-toggle ew-audio-player-btn-big" title="播放/暂停">${ICONS.play}</a>
          <a class="ew-audio-player-btn ew-audio-player-next" title="下一曲">${ICONS.next}</a>
          <a class="ew-audio-player-btn ew-audio-player-mode" title="列表循环">${ICONS.cycle}</a>
          <a class="ew-audio-player-btn ew-audio-player-list-btn" title="播放列表">${ICONS.list}</a>
          <div class="ew-audio-player-volume">
            <a class="ew-audio-player-btn ew-audio-player-volume-btn" title="音量">${ICONS.volume}</a>
            <div class="ew-audio-player-volume-box">
              <div class="ew-audio-player-volume-con"></div>
              <div class="ew-audio-player-volume-slider"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="ew-audio-player-lyrics"></div>
    </div>
    <div class="ew-audio-player-list"></div>
  `;
  container.appendChild(box);

  const audio = document.createElement("audio");
  box.appendChild(audio);

  /* ---------- 缓存 DOM 引用 ---------- */
  const titleEl = ewAudioPlayerGetEle(box, ".ew-audio-player-title")!;
  const realTime = ewAudioPlayerGetEle(box, ".ew-audio-player-real-time")!;
  const totalTime = ewAudioPlayerGetEle(box, ".ew-audio-player-total-time")!;
  const progress = ewAudioPlayerGetEle(box, ".ew-audio-player-progress")!;
  const progressBar = ewAudioPlayerGetEle(box, ".ew-audio-player-progress-bar")!;
  const cover = ewAudioPlayerGetEle(box, ".ew-audio-player-cover")!;
  const toggleBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-toggle")!;
  const prevBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-prev")!;
  const nextBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-next")!;
  const modeBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-mode")!;
  const listBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-list-btn")!;
  const listEl = ewAudioPlayerGetEle(box, ".ew-audio-player-list")!;
  const lyricsEl = ewAudioPlayerGetEle(box, ".ew-audio-player-lyrics")!;
  const volumeBtn = ewAudioPlayerGetEle(box, ".ew-audio-player-volume-btn")!;
  const volumeBox = ewAudioPlayerGetEle(box, ".ew-audio-player-volume-box")!;
  const volumeCon = ewAudioPlayerGetEle(box, ".ew-audio-player-volume-con")!;
  const volumeSlider = ewAudioPlayerGetEle(box, ".ew-audio-player-volume-slider")!;

  // 单曲时隐藏列表相关按钮
  const single = tracks.length < 2;
  if (single) {
    prevBtn.style.display = "none";
    nextBtn.style.display = "none";
    modeBtn.style.display = "none";
    listBtn.style.display = "none";
  }

  /* ---------- 歌词 ---------- */
  const renderLyrics = () => {
    const lrc = tracks[index].lrc || opts.lrc || "";
    lyrics = parseLrc(lrc);
    activeLine = -1;
    lyricsEl.innerHTML = "";
    box.classList.toggle("has-lyrics", lyrics.length > 0);
    lyrics.forEach((line, i) => {
      const p = document.createElement("p");
      p.className = "ew-audio-player-lyric-line";
      p.textContent = line.text;
      p.addEventListener("click", () => {
        audio.currentTime = line.time;
        if (audio.paused) play();
      });
      lyricsEl.appendChild(p);
      void i;
    });
  };

  /** 当前时间对应的歌词行（二分，提前 0.2s 高亮） */
  const findActiveLine = (t: number): number => {
    let lo = 0;
    let hi = lyrics.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lyrics[mid].time <= t + 0.2) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  };

  const syncLyric = () => {
    if (!lyrics.length) return;
    const next = findActiveLine(audio.currentTime);
    if (next === activeLine) return;
    const lines = lyricsEl.children;
    if (activeLine >= 0 && lines[activeLine]) lines[activeLine].classList.remove("active");
    activeLine = next;
    if (activeLine >= 0 && lines[activeLine]) {
      const line = lines[activeLine] as HTMLElement;
      line.classList.add("active");
      // 高亮行滚到歌词区中间（直接赋值 scrollTop 比 scrollTo(smooth) 更可靠，
      // 平滑动画由 CSS scroll-behavior: smooth 提供）
      const target = line.offsetTop - lyricsEl.clientHeight / 2 + line.clientHeight / 2;
      const max = lyricsEl.scrollHeight - lyricsEl.clientHeight;
      lyricsEl.scrollTop = Math.max(0, Math.min(target, max > 0 ? max : 0));
    }
  };

  /* ---------- 播放列表 ---------- */
  const renderList = () => {
    if (single) return;
    listEl.innerHTML = "";
    tracks.forEach((t, i) => {
      const item = document.createElement("div");
      item.className = "ew-audio-player-list-item" + (i === index ? " active" : "");
      item.textContent = t.name || `曲目 ${i + 1}`;
      item.addEventListener("click", () => select(i));
      listEl.appendChild(item);
    });
  };

  /* ---------- 播放控制 ---------- */
  const play = () => {
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  };
  const pause = () => audio.pause();
  const toggle = () => (audio.paused || audio.ended ? play() : pause());

  const refreshTrackUI = () => {
    titleEl.textContent = tracks[index].name || "未知音频";
    titleEl.title = tracks[index].name || "";
    realTime.textContent = "00:00";
    totalTime.textContent = "00:00";
    progressBar.style.width = "0%";
    renderLyrics();
    renderList();
  };

  const loadTrack = (i: number, autoplayTrack: boolean) => {
    index = (i + tracks.length) % tracks.length;
    audio.src = tracks[index].src;
    refreshTrackUI();
    if (autoplayTrack) play();
  };

  const select = (i: number) => {
    if (i === index) {
      play();
      return;
    }
    loadTrack(i, true);
  };

  const randomIndex = () => Math.floor(Math.random() * tracks.length);

  const next = () => {
    if (!tracks.length) return;
    loadTrack(mode === "random" ? randomIndex() : index + 1, true);
  };
  const prev = () => {
    if (!tracks.length) return;
    loadTrack(mode === "random" ? randomIndex() : index - 1, true);
  };

  const setMode = (m: PlayMode) => {
    mode = m;
    modeBtn.innerHTML = ICONS[m];
    modeBtn.title = MODE_TEXT[m];
  };

  /* ---------- 事件绑定 ---------- */
  toggleBtn.addEventListener("click", toggle);
  cover.addEventListener("click", toggle);
  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);
  modeBtn.addEventListener("click", () => {
    setMode(MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length]);
  });
  listBtn.addEventListener("click", () => listEl.classList.toggle("show"));

  audio.addEventListener("play", () => {
    box.classList.add("is-playing");
    toggleBtn.innerHTML = ICONS.pause;
  });
  audio.addEventListener("pause", () => {
    box.classList.remove("is-playing");
    toggleBtn.innerHTML = ICONS.play;
  });
  audio.addEventListener("loadedmetadata", () => {
    totalTime.textContent = formatTime(audio.duration);
  });
  audio.addEventListener("timeupdate", () => {
    if (isFinite(audio.duration) && audio.duration > 0) {
      progressBar.style.width = (audio.currentTime / audio.duration) * 100 + "%";
      totalTime.textContent = formatTime(audio.duration);
    }
    realTime.textContent = formatTime(audio.currentTime);
    syncLyric();
  });
  audio.addEventListener("ended", () => {
    if (mode === "once") {
      audio.currentTime = 0;
      play();
    } else if (tracks.length > 1) {
      next();
    }
  });

  // 进度条点击跳转
  progress.addEventListener("click", (e) => {
    if (!isFinite(audio.duration) || audio.duration <= 0) return;
    const rect = progress.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  });

  /* ---------- 音量 ---------- */
  let lastVolume = opts.volume;
  const layoutVolume = () => {
    const w = volumeBox.clientWidth || 0;
    if (w > 0) {
      const sliderLeft = Math.min(Math.max(0, audio.volume * w - 6), w - 12);
      const fillWidth = Math.min(audio.volume * w, w);
      volumeSlider.style.left = sliderLeft + "px";
      volumeCon.style.width = fillWidth + "px";
    }
    volumeBtn.innerHTML = audio.volume === 0 ? ICONS.mute : ICONS.volume;
  };
  audio.volume = Math.min(1, Math.max(0, opts.volume));
  bindSlider(volumeSlider, volumeBox, volumeCon, 6, (ratio) => {
    audio.volume = ratio;
    volumeBtn.innerHTML = audio.volume === 0 ? ICONS.mute : ICONS.volume;
  });
  volumeBtn.addEventListener("click", () => {
    if (audio.volume > 0) {
      lastVolume = audio.volume;
      audio.volume = 0;
    } else {
      audio.volume = lastVolume || opts.volume;
    }
    layoutVolume();
  });

  // 音量条行内常显。初始化时若 CSS 尚未应用（与脚本并行加载场景），
  // volumeBox.clientWidth 可能为 0 或异常偏大，导致滑块/填充条溢出。
  // 用 ResizeObserver 监听真实尺寸，就绪后再校准一次，避免首帧错位。
  let volumeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    volumeObserver = new ResizeObserver(() => layoutVolume());
    volumeObserver.observe(volumeBox);
  }
  // 首帧校准；若此时尺寸为 0，ResizeObserver 会在布局就绪后补一次
  layoutVolume();
  requestAnimationFrame(layoutVolume);

  /* ---------- 初始化 ---------- */
  setMode(mode);
  loadTrack(0, opts.autoplay);

  /* ---------- 返回对外接口 ---------- */
  return {
    el: box,
    audio,
    play,
    pause,
    toggle,
    next,
    prev,
    select,
    setMode,
    destroy: () => {
      if (volumeObserver) {
        volumeObserver.disconnect();
        volumeObserver = null;
      }
      audio.pause();
      audio.removeAttribute("src");
      if (box.parentNode) box.parentNode.removeChild(box);
    },
  };
}
