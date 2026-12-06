/**
 * ew-video-player-pro —— 原生 HTML5 视频播放器
 * TypeScript 实现，hls.js 按需动态加载
 *
 * 用法：
 *   HTML:   <div id="player-box"></div>          ← 只需一个容器
 *   JS:     import { createPlayer } from 'ew-video-player-pro';
 *           const p = createPlayer('#player-box', {
 *             src: '/demo.mp4', volume: 0.7, autoplay: false
 *           });
 *           p.play();  p.pause();  p.destroy();
 */

import type Hls from "hls.js";
import { bindSlider, ewVideoPlayerGetEle, formatTime } from "./util";

/** 清晰度档位 */
export interface PlayerQuality {
  /** 档位名称，如 "1080P"、"蓝光" */
  label: string;
  /** 该档位播放地址（m3u8 或普通 mp4） */
  src: string;
  /** 设为默认档位（缺省取第一个） */
  default?: boolean;
}

/**
 * 自定义控制按钮（业务扩展位）
 * 典型场景：收藏、加入播放队列、分享、字幕开关等。
 * 可通过 options.customControls 初始化，或用实例方法 addControl / updateControl / removeControl 动态增删改。
 */
export interface PlayerControl {
  /** 唯一标识，动态更新/移除时使用 */
  id: string;
  /** 悬浮提示（title） */
  title?: string;
  /**
   * 图标：支持三种写法
   * - 内联 SVG/HTML 片段（以 < 开头，如 `<svg ...>...</svg>`）
   * - 图片地址（http(s)://、data: 或以 .svg/.png/.jpg/.gif/.webp 结尾）
   * - 纯文本（无 icon 时同样可用 label）
   */
  icon?: string;
  /** 纯文字按钮文案（与 icon 互斥，icon 优先） */
  label?: string;
  /** 激活态（如已收藏），默认 false */
  active?: boolean;
  /** 是否显示，默认 true */
  visible?: boolean;
  /** 点击回调，入参为播放器实例，可在回调里调用 updateControl 切换选中态 */
  onClick?: (player: PlayerInstance) => void;
}

export interface PlayerOptions {
  /** 视频地址（传入容器时必填；传入已有 video 元素时可不传，回退元素自带 src 属性） */
  src?: string;
  /** 自定义控制按钮（追加在内置齿轮/音量/全屏按钮的左侧，按传入顺序排列） */
  customControls?: PlayerControl[];
  /**
   * 多清晰度列表。传入后齿轮菜单出现"清晰度"分组，切换时保持播放进度与倍速。
   * 档位地址为 .m3u8 时自动启用 HLS：Safari 走原生，其余浏览器动态加载 hls.js。
   * 若 src 本身是含多档的主 m3u8，解析后会自动生成清晰度菜单（含"自动"ABR 档），无需再传 qualities。
   */
  qualities?: PlayerQuality[];
  /** 初始音量 0~1，默认 0.7 */
  volume?: number;
  /** 是否自动播放（有声被拦截时静音兜底） */
  autoplay?: boolean;
  /** 主题色类名，默认 'blue' */
  theme?: string;
  /** 外层容器 className，默认 'ew-video-player' */
  className?: string;
  /** 视频填充模式：cover=铺满容器（默认，可能裁切），contain=保持宽高比显示完整视频（留黑/灰边） */
  fitMode?: "cover" | "contain";
  /**
   * 保护模式：阻止右键/长按/拖拽复制、隐藏 DOM 中的 src 属性、禁用下载按钮。
   * 注意：纯前端无法彻底隐藏地址（Network 面板、浏览器缓存、v.currentSrc 仍可获取），
   * 真正的防盗链需后端签名 URL / HLS 加密 / CDN Referer 校验。
   */
  protected?: boolean;
  /**
   * fetch 下载为 Blob 播放。video.src 显示 blob:https://当前域名/uuid，
   * 普通用户右键/复制地址/下载按钮都拿不到真实源 URL。
   * 前提：fetch 目标必须同源或服务端返回 CORS（Access-Control-Allow-Origin）。
   * 注意：整个视频会加载到内存，大视频（>100MB）慎用。
   */
  fetchAsBlob?: boolean;
  /** Blob 的 MIME 类型，默认 "video/mp4"，fetchAsBlob 时生效 */
  blobVideoType?: string;
  /**
   * 方向键快进/快退步长（秒），默认 5；传 0 可关闭该快捷键。
   * 焦点在 input/textarea/select/可编辑区域时不会劫持方向键。
   */
  seekStep?: number;
  /** Shift + 方向键的大步长（秒），默认 15 */
  seekStepLarge?: number;
}

export interface PlayerInstance {
  /** 外层 DOM 容器 */
  el: HTMLDivElement;
  /** 原生 <video> 元素 */
  video: HTMLVideoElement;
  play(): void;
  pause(): void;
  toggle(): void;
  /** 追加自定义控制按钮；同 id 已存在时等价于更新 */
  addControl(control: PlayerControl): void;
  /** 按 id 移除自定义控制按钮 */
  removeControl(id: string): void;
  /** 按 id 局部更新自定义按钮（如切换 active 选中态、显隐） */
  updateControl(id: string, patch: Partial<Omit<PlayerControl, "id">>): void;
  /** 销毁播放器（移除 DOM + 清理事件） */
  destroy(): void;
}

export function createPlayer(
  target: HTMLElement | string,
  options: PlayerOptions
): PlayerInstance | null {
  // 兼容 selector 字符串；既支持传入已有 <video>（旧用法），也支持传入任意容器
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

  // 传入容器时播放器内部自己创建 <video>，调用方无需在 HTML 里写 video 元素
  const internalVideo = !(container instanceof HTMLVideoElement);
  const v = internalVideo ? document.createElement("video") : (container as HTMLVideoElement);
  if (internalVideo) {
    v.setAttribute("playsinline", "");
  }
  const opts: Required<Pick<PlayerOptions, "volume" | "autoplay" | "theme" | "className" | "fitMode" | "protected" | "fetchAsBlob" | "blobVideoType" | "seekStep" | "seekStepLarge">> & PlayerOptions = {
    volume: 0.7,
    autoplay: false,
    theme: "blue",
    className: "ew-video-player",
    fitMode: "cover",
    protected: false,
    fetchAsBlob: false,
    blobVideoType: "video/mp4",
    seekStep: 5,
    seekStepLarge: 15,
    ...options,
  };
  // src 优先级：qualities 默认档 > options.src > video 元素已有 src 属性
  const qualityList = (options.qualities || []).filter((q) => q && q.src);
  const initialQuality = qualityList.find((q) => q.default) || qualityList[0];
  const finalSrc = (initialQuality ? initialQuality.src : "") || options.src || v.getAttribute("src") || "";
  if (!finalSrc) return null;

  const isHlsSource = (url: string) => /\.m3u8(\?|#|$)/i.test(url);
  /** 初始源是否为 HLS（决定预览模式与 fetchAsBlob 是否生效） */
  const hlsMode = isHlsSource(finalSrc);
  /** hls.js 实例（Safari 原生 HLS 时为 null） */
  let hls: Hls | null = null;
  /** 主 m3u8 解析出的自动档位；空数组表示未启用 */
  let autoLevels: { label: string; index: number }[] = [];
  let currentQuality = initialQuality ? qualityList.indexOf(initialQuality) : -1;
  let currentAutoLevel = -1; // -1 = 自动 ABR

  // blob URL 引用（destroy 时释放）
  let blobUrl: string | null = null;
  let destroyed = false;
  // 进度条悬停预览用的小视频元素（DOM 创建后赋值）
  let previewVideo: HTMLVideoElement | null = null;

  // HLS 流无法整段 fetch 成单个 Blob，m3u8 源下 fetchAsBlob 自动失效
  if (opts.fetchAsBlob && !hlsMode) {
    // 立即清除 DOM 上的原始地址，避免加载期间暴露真实源
    try { v.removeAttribute("src"); } catch {}
    // fetch 下载为 Blob，再生成 Object URL 赋给 video.src
    fetch(finalSrc)
      .then((res) => {
        if (!res.ok) throw new Error(`fetchAsBlob: HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (destroyed) return;  // 已销毁，丢弃
        const blob = new Blob([buf], { type: opts.blobVideoType });
        blobUrl = URL.createObjectURL(blob);
        v.src = blobUrl;
        // 预览小视频同样使用 blob 地址
        if (previewVideo) previewVideo.src = blobUrl;
      })
      .catch((err) => {
        if (destroyed) return;
        console.error("[ew-video-player] fetchAsBlob 失败，回退直连:", err);
        v.src = finalSrc;
        if (previewVideo) previewVideo.src = finalSrc;
      });
  }

  // 视频填充模式：cover=铺满（默认），contain=保持宽高比
  v.style.objectFit = opts.fitMode;
  // 保护模式：加原生视频级防护属性
  if (opts.protected) {
    v.setAttribute("playsinline", "");
    v.setAttribute("disablepictureinpicture", "");
    // controlsList 防右键保存、PiP、远程播放
    if (!v.hasAttribute("controls")) {
      v.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
    }
    // 注意：不能设置 crossOrigin，否则跨域直链播放会被 CORS 拦截（仅 fetchAsBlob 需要 CORS）
    // 阻止长按/右键菜单
    v.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------- 构造 DOM ---------- */
  const box = document.createElement("div");
  box.className = `${opts.className} ${opts.theme}${opts.protected ? " ew-video-player-protected" : ""}`;
  if (internalVideo) {
    box.appendChild(v);
    container.appendChild(box);
    // 播放器绝对定位铺满容器，容器必须是定位上下文
    if (getComputedStyle(container).position === "static") {
      container.style.position = "relative";
    }
  } else {
    v.parentNode!.insertBefore(box, v);
    box.appendChild(v);
  }

  const prompt = document.createElement("div");
  prompt.className = "ew-video-player-prompt";
  prompt.textContent = "视频加载中......";
  box.appendChild(prompt);

  /* ---------- 键盘快捷键：方向键快退/快进 ---------- */
  box.tabIndex = 0;
  box.style.outline = "none";
  const focusBox = () => {
    try {
      box.focus({ preventScroll: true });
    } catch {
      /* 旧浏览器不支持 options 参数时忽略 */
    }
  };
  box.addEventListener("pointerdown", focusBox);

  const isEditableTarget = (target: EventTarget | null): boolean => {
    const el = target as HTMLElement | null;
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable === true;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = opts.seekStep || 0;
    if (!step) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    // 输入框/可编辑区域内不劫持方向键（弹幕输入、搜索框等）
    if (isEditableTarget(event.target)) return;
    const offset = event.key === "ArrowRight" ? event.shiftKey ? opts.seekStepLarge || step : step : -(event.shiftKey ? opts.seekStepLarge || step : step);
    const duration = Number.isFinite(v.duration) ? v.duration : 0;
    const upper = duration > 0 ? Math.max(0, duration - 0.05) : Number.POSITIVE_INFINITY;
    try {
      v.currentTime = Math.min(upper, Math.max(0, v.currentTime + offset));
    } catch {
      /* 元数据未就绪时忽略 */
    }
    event.preventDefault();
  };
  box.addEventListener("keydown", onKeyDown);

  const controls = document.createElement("div");
  controls.className = "ew-video-player-controls";
  controls.innerHTML = `
    <div class="ew-video-player-seek">
      <div class="ew-video-player-seek-buffer"></div>
      <div class="ew-video-player-seek-con"></div>
      <div class="ew-video-player-seek-slider"></div>
      <div class="ew-video-player-preview-box">
        <video muted playsinline preload="auto"></video>
        <span>00:00</span>
        <i></i>
      </div>
    </div>
    <a title="play/pause" class="ew-video-player-play"></a>
    <div class="ew-video-player-timer"><span class="ew-video-player-real-time">00:00</span>/<span class="ew-video-player-total-time">00:00</span></div>
    <div class="ew-video-player-audio">
      <a title="mute/unmute" class="ew-video-player-audio-button"></a>
      <div class="ew-video-player-audio-box">
        <div class="ew-video-player-audio-con"></div>
        <div class="ew-video-player-audio-slider"></div>
      </div>
    </div>
    <a title="settings" class="ew-video-player-gear"></a>
    <ul class="ew-video-player-settings">
      <li class="ew-video-player-settings-entry ew-video-player-speed-entry">
        <span class="ew-video-player-settings-label">播放速度</span>
        <span class="ew-video-player-settings-value ew-video-player-speed-value">1.0x</span>
      </li>
      <li class="ew-video-player-settings-entry ew-video-player-quality-entry">
        <span class="ew-video-player-settings-label">播放品质</span>
        <span class="ew-video-player-settings-value ew-video-player-quality-value"></span>
      </li>
      <li class="ew-video-player-settings-divider"></li>
      <li class="ew-video-player-settings-entry ew-video-player-settings-download">
        <span class="ew-video-player-settings-label">下载视频</span>
      </li>
    </ul>
    <ul class="ew-video-player-settings ew-video-player-settings-sub" data-panel="speed">
      <li class="ew-video-player-settings-back">播放速度</li>
      <li class="ew-video-player-speed-option" data-speed="0.5">0.5x</li>
      <li class="ew-video-player-speed-option" data-speed="0.75">0.75x</li>
      <li class="ew-video-player-speed-option active" data-speed="1">1.0x</li>
      <li class="ew-video-player-speed-option" data-speed="1.25">1.25x</li>
      <li class="ew-video-player-speed-option" data-speed="1.5">1.5x</li>
      <li class="ew-video-player-speed-option" data-speed="2">2.0x</li>
    </ul>
    <ul class="ew-video-player-settings ew-video-player-settings-sub" data-panel="quality">
      <li class="ew-video-player-settings-back">播放品质</li>
    </ul>
    <div class="ew-video-player-screen"></div>
    <div class="ew-video-player-status"></div>
  `;
  box.appendChild(controls);

  /* ---------- 自定义控制按钮容器（业务扩展位，置于内置按钮组左侧） ---------- */
  const extraWrap = document.createElement("div");
  extraWrap.className = "ew-video-player-extra";
  controls.appendChild(extraWrap);

  /* ---------- 缓存 DOM 引用 ---------- */
  const seek = ewVideoPlayerGetEle(controls, ".ew-video-player-seek") as HTMLElement & { _videoDuration?: number };
  const seekBuffer = ewVideoPlayerGetEle(controls, ".ew-video-player-seek-buffer")!;
  const seekCon = ewVideoPlayerGetEle(controls, ".ew-video-player-seek-con")!;
  const seekSlider = ewVideoPlayerGetEle(controls, ".ew-video-player-seek-slider")!;
  const viewBox = ewVideoPlayerGetEle(controls, ".ew-video-player-preview-box")!;
  const viewVideo = ewVideoPlayerGetEle(viewBox, "video") as HTMLVideoElement;
  const viewTime = ewVideoPlayerGetEle(viewBox, "span")!;
  const viewArrow = ewVideoPlayerGetEle(viewBox, "i")!;
  const playBtn = ewVideoPlayerGetEle(controls, ".ew-video-player-play")!;
  const realTime = ewVideoPlayerGetEle(controls, ".ew-video-player-real-time")!;
  const totalTime = ewVideoPlayerGetEle(controls, ".ew-video-player-total-time")!;
  const audioBtn = ewVideoPlayerGetEle(controls, ".ew-video-player-audio-button")!;
  const audioBox = ewVideoPlayerGetEle(controls, ".ew-video-player-audio-box")!;
  const audioCon = ewVideoPlayerGetEle(controls, ".ew-video-player-audio-con")!;
  const audioSlider = ewVideoPlayerGetEle(controls, ".ew-video-player-audio-slider")!;
  const screenBtn = ewVideoPlayerGetEle(controls, ".ew-video-player-screen")!;
  const status = ewVideoPlayerGetEle(controls, ".ew-video-player-status")!;
  const gearBtn = ewVideoPlayerGetEle(controls, ".ew-video-player-gear")!;
  const settingsMenu = ewVideoPlayerGetEle(controls, ".ew-video-player-settings")!;

  /* ---------- 自定义控制按钮（收藏 / 播放队列 / 分享等业务扩展） ---------- */
  // 实例在末尾创建，这里先声明占位：onClick 回调运行时才访问，不存在初始化前使用的问题
  let instance!: PlayerInstance;

  interface ControlEntry { def: PlayerControl; btn: HTMLElement }
  const controlEntries = new Map<string, ControlEntry>();
  /** 图标字符串是图片地址（而非 SVG/文字） */
  const isIconUrl = (s: string) =>
    /^(https?:)?\/\//.test(s) || s.startsWith("data:") || /\.(svg|png|jpe?g|gif|webp)(\?|#)?$/i.test(s);

  const applyControl = (btn: HTMLElement, def: PlayerControl) => {
    const text = def.label || "";
    btn.title = def.title || text;
    btn.setAttribute("aria-label", def.title || text);
    const icon = (def.icon || "").trim();
    // 每次重绘前重置三种渲染方式，避免 updateControl 切换图标时残留旧内容
    btn.style.backgroundImage = "";
    btn.classList.remove("ew-video-player-extra-text");
    if (icon.startsWith("<")) {
      btn.innerHTML = icon;
    } else if (icon && isIconUrl(icon)) {
      btn.textContent = "";
      btn.style.backgroundImage = `url("${icon}")`;
    } else {
      btn.textContent = icon || text;
      if (!icon) btn.classList.add("ew-video-player-extra-text");
    }
    btn.classList.toggle("ew-video-player-extra-active", !!def.active);
    btn.style.display = def.visible === false ? "none" : "";
  };

  const addControl = (def: PlayerControl) => {
    if (!def || !def.id) return;
    const exist = controlEntries.get(def.id);
    if (exist) {
      exist.def = { ...def };
      applyControl(exist.btn, exist.def);
      return;
    }
    const btn = document.createElement("a");
    btn.className = "ew-video-player-extra-btn";
    btn.setAttribute("role", "button");
    btn.dataset.control = def.id;
    applyControl(btn, def);
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      controlEntries.get(def.id)?.def.onClick?.(instance);
    });
    extraWrap.appendChild(btn);
    controlEntries.set(def.id, { def, btn });
  };

  const removeControl = (id: string) => {
    const entry = controlEntries.get(id);
    if (!entry) return;
    entry.btn.remove();
    controlEntries.delete(id);
  };

  const updateControl = (id: string, patch: Partial<Omit<PlayerControl, "id">>) => {
    const entry = controlEntries.get(id);
    if (!entry) return;
    entry.def = { ...entry.def, ...patch, id };
    applyControl(entry.btn, entry.def);
  };

  (opts.customControls || []).forEach(addControl);

  /* ---------- HLS 源装配 ---------- */
  const setupHlsSource = (src: string) => {
    // Safari 原生支持 HLS，无需 hls.js
    if (v.canPlayType("application/vnd.apple.mpegurl")) {
      v.src = src;
      return;
    }
    import("hls.js")
      .then(({ default: HlsCtor }) => {
        if (destroyed) return;
        if (!HlsCtor.isSupported()) {
          console.warn("[ew-video-player] 当前浏览器不支持 MSE，无法播放 HLS 源");
          return;
        }
        hls = new HlsCtor();
        hls.loadSource(src);
        hls.attachMedia(v);
        // 主播放列表自带多档且未显式传 qualities：自动生成清晰度菜单（含"自动"档）
        hls.on(HlsCtor.Events.MANIFEST_PARSED, () => {
          if (!hls || qualityList.length > 0 || hls.levels.length < 2) return;
          autoLevels = hls.levels.map((lv, i) => ({
            label: lv.height ? `${lv.height}P` : `${Math.round((lv.bitrate || 0) / 1024)}kbps`,
            index: i,
          }));
          buildQualityMenu();
        });
      })
      .catch((err) => console.error("[ew-video-player] hls.js 加载失败:", err));
  };

  previewVideo = viewVideo;
  if (hlsMode) {
    setupHlsSource(finalSrc);
    // m3u8 无法直接给预览小视频出帧，预览框退化为仅显示时间
    viewBox.classList.add("ew-video-player-preview-time-only");
  } else if (!opts.fetchAsBlob) {
    // 非 blob 模式：主视频与预览视频都用真实地址
    v.src = finalSrc;
    viewVideo.src = finalSrc;
  } else if (blobUrl) {
    viewVideo.src = blobUrl;
  }
  v.volume = Math.min(1, Math.max(0, opts.volume));

  /* ---------- 播放 / 暂停 ---------- */
  const togglePlay = () => {
    if (v.paused || v.ended) {
      const p = v.play();
      if (p && typeof (p as Promise<void>).catch === "function") (p as Promise<void>).catch(() => {});
    } else {
      v.pause();
    }
  };
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  playBtn.addEventListener("click", togglePlay);
  /**
   * 视频画面点击：
   * - 触摸端：只切换控制条显隐（YouTube/抖音风格），播放/暂停交给按钮
   * - PC 端：非全屏切换播放/暂停；全屏且控制条已隐藏时先唤出控制条（否则用户没有任何入口找回控制条）
   */
  box.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    // 控制条内的按钮各自有处理逻辑，不参与画面点击
    if (target.closest(".ew-video-player-controls")) return;
    if (isTouch) {
      box.classList.toggle("ew-video-player-controls-show");
      return;
    }
    if (inFullscreenMode() && !box.classList.contains("ew-video-player-controls-show")) {
      flashControls(3000);
      return;
    }
    togglePlay();
  });
  /* ---------- 控制条自动隐藏（移动端触摸 / 全屏无交互共用同一个计时器） ---------- */
  let controlsHideTimer: ReturnType<typeof setTimeout> | null = null;
  const clearControlsHideTimer = () => {
    if (controlsHideTimer) {
      clearTimeout(controlsHideTimer);
      controlsHideTimer = null;
    }
  };
  /** 设置菜单是否打开（打开期间保持控制条显示） */
  function settingsOpen() {
    return !!controls.querySelector(".ew-video-player-settings.show");
  }
  /** 唤出控制条，delay ms 无交互后自动隐藏（暂停中或设置菜单打开时保持显示） */
  const flashControls = (delay: number) => {
    box.classList.add("ew-video-player-controls-show");
    clearControlsHideTimer();
    controlsHideTimer = setTimeout(() => {
      controlsHideTimer = null;
      if (!v.paused && !settingsOpen()) box.classList.remove("ew-video-player-controls-show");
    }, delay);
  };

  /* 移动端：播放中定期自动显示控制条（避免用户找不到暂停按钮），触摸 4s 无操作自动隐藏 */
  if (isTouch) {
    v.addEventListener("play", () => box.classList.add("ew-video-player-controls-show"));
    const scheduleHide = () => {
      clearControlsHideTimer();
      controlsHideTimer = setTimeout(() => {
        controlsHideTimer = null;
        if (!v.paused) box.classList.remove("ew-video-player-controls-show");
      }, 4000);
    };
    ["click", "touchstart"].forEach((ev) => {
      box.addEventListener(ev, scheduleHide, { passive: true });
    });
    v.addEventListener("pause", clearControlsHideTimer);
  }
  v.addEventListener("play", () => playBtn.classList.add("ew-video-player-pause"));
  v.addEventListener("pause", () => playBtn.classList.remove("ew-video-player-pause"));
  v.addEventListener("ended", () => playBtn.classList.remove("ew-video-player-pause"));

  /* ---------- 元数据 & 进度 ---------- */
  v.addEventListener("loadedmetadata", () => {
    prompt.style.display = "none";
    totalTime.textContent = formatTime(v.duration);
    realTime.textContent = formatTime(v.currentTime);
    seek._videoDuration = v.duration;
    // 保护模式：加载完成后清除 DOM 上的 src 属性（v.currentSrc 仍可获取，这是浏览器限制）
    if (opts.protected) {
      try { v.removeAttribute("src"); } catch {}
    }
  });
  v.addEventListener("error", () => { prompt.textContent = "视频加载失败"; });
  v.addEventListener("timeupdate", () => {
    if (!isFinite(v.duration) || v.duration <= 0) return;
    const ratio = v.currentTime / v.duration;
    const w = seek.clientWidth;
    seekSlider.style.left = ratio * w - 8 + "px";
    seekCon.style.width = ratio * w + "px";
    realTime.textContent = formatTime(v.currentTime);
  });
  v.addEventListener("progress", () => {
    if (!isFinite(v.duration) || v.duration <= 0 || v.buffered.length === 0) return;
    const end = v.buffered.end(v.buffered.length - 1);
    seekBuffer.style.width = (end / v.duration) * seek.clientWidth + "px";
  });
  // 初始加载阶段由中央 prompt 提示，控制条 spinner 仅在播放后缓冲时显示，避免双加载动画
  v.addEventListener("waiting", () => { if (prompt.style.display === "none") status.style.display = "block"; });
  v.addEventListener("playing", () => { status.style.display = "none"; });
  v.addEventListener("canplay", () => { status.style.display = "none"; });

  /* ---------- 进度条滑块 ---------- */
  bindSlider(
    seekSlider, seek, seekCon, 8,
    (time) => { if (isFinite(time)) v.currentTime = time; },
    realTime
  );
  // 把 duration 挂到 seek 上供 bindSlider 内部计算百分比
  seek._videoDuration = 0;
  v.addEventListener("loadedmetadata", () => { seek._videoDuration = v.duration; });

  /* ---------- 音量滑块 ---------- */
  /** 记忆静音前的音量，取消静音时恢复（初始音量非法时回退 0.7） */
  let lastVolume = v.volume > 0 ? v.volume : 0.7;
  const layoutAudio = () => {
    audioSlider.style.left = v.volume * audioBox.clientWidth - 6 + "px";
    audioCon.style.width = v.volume * audioBox.clientWidth + "px";
  };
  /** 以 video 真实状态（v.muted / v.volume）为唯一依据同步音量 UI */
  const syncAudioUI = () => {
    audioBtn.classList.toggle("ew-video-player-audio-mute", v.muted || v.volume === 0);
    layoutAudio();
  };
  bindSlider(
    audioSlider, audioBox, audioCon, 6,
    (vol) => {
      vol = Math.min(1, Math.max(0, vol));
      // 拖动即解除静音（修复 autoplay 静音兜底后"拖不动、没声音"的假象）
      v.muted = false;
      v.volume = vol;
      if (vol > 0) lastVolume = vol;
      syncAudioUI();
    }
  );
  audioBtn.addEventListener("click", () => {
    if (v.muted || v.volume === 0) {
      v.muted = false;
      v.volume = lastVolume;
    } else {
      lastVolume = v.volume;
      v.muted = true;
    }
    syncAudioUI();
  });
  // 外部改动（autoplay 静音兜底、脚本、浏览器快捷键）统一由 volumechange 同步 UI
  v.addEventListener("volumechange", syncAudioUI);
  syncAudioUI();

  /* ---------- 进度条预览（PC 悬停 / 移动端触摸拖动） ---------- */
  let previewTimer: number | null = null;
  let previewHideTimer: number | null = null;
  let touchSeekTime: number | null = null;

  const showPreviewAt = (clientX: number): number | null => {
    const w = seek.clientWidth;
    if (!w || !isFinite(v.duration) || v.duration <= 0) return null;
    const view = Math.min(w, Math.max(0, clientX - seek.getBoundingClientRect().left));
    const time = v.duration * view / w;
    if (view <= 30) {
      viewBox.style.left = "-20px";
      viewArrow.style.left = view + 15 + "px";
    } else if (view >= w - 30) {
      viewBox.style.left = w - 80 + "px";
      viewArrow.style.left = view - w + 75 + "px";
    } else {
      viewBox.style.left = view - 50 + "px";
      viewArrow.style.left = "44px";
    }
    viewTime.textContent = formatTime(time);
    viewBox.style.display = "block";
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = window.setTimeout(() => {
      try { viewVideo.currentTime = time; } catch { /* 视频未就绪时可能抛错 */ }
    }, 120);
    return time;
  };

  const hidePreview = () => {
    viewBox.style.display = "none";
    if (previewTimer) clearTimeout(previewTimer);
  };

  // PC：鼠标悬停即显示缩略帧
  seek.addEventListener("mousemove", (e) => {
    showPreviewAt(e.clientX);
  });
  seek.addEventListener("mouseleave", () => {
    if (previewHideTimer) clearTimeout(previewHideTimer);
    hidePreview();
  });

  // 移动端：按住/拖动进度条显示缩略帧，松手后跳转到对应时间
  const onSeekTouchMove = (e: TouchEvent) => {
    if (!e.touches.length) return;
    const t = showPreviewAt(e.touches[0].clientX);
    if (t != null) touchSeekTime = t;
  };
  const endSeekTouch = () => {
    document.removeEventListener("touchmove", onSeekTouchMove as EventListener);
    document.removeEventListener("touchend", endSeekTouch);
    document.removeEventListener("touchcancel", endSeekTouch);
    if (touchSeekTime != null && isFinite(touchSeekTime)) {
      v.currentTime = touchSeekTime;
      touchSeekTime = null;
    }
    // 松手后保留 800ms，方便看清缩略帧与时间
    if (previewHideTimer) clearTimeout(previewHideTimer);
    previewHideTimer = window.setTimeout(hidePreview, 800);
  };
  seek.addEventListener("touchstart", (e) => {
    if (!e.touches.length) return;
    touchSeekTime = showPreviewAt(e.touches[0].clientX);
    document.addEventListener("touchmove", onSeekTouchMove as EventListener, { passive: true });
    document.addEventListener("touchend", endSeekTouch);
    document.addEventListener("touchcancel", endSeekTouch);
  }, { passive: true });

  /* ---------- 齿轮 / 设置菜单 ---------- */
  // 一级菜单：播放速度 / 播放品质 / 下载视频；前两项点击后展开二级面板
  const speedPanel = ewVideoPlayerGetEle(controls, '.ew-video-player-settings-sub[data-panel="speed"]')!;
  const qualityPanel = ewVideoPlayerGetEle(controls, '.ew-video-player-settings-sub[data-panel="quality"]')!;
  const speedEntry = ewVideoPlayerGetEle(controls, ".ew-video-player-speed-entry")!;
  const qualityEntry = ewVideoPlayerGetEle(controls, ".ew-video-player-quality-entry")!;
  const speedValue = ewVideoPlayerGetEle(speedEntry, ".ew-video-player-speed-value")!;
  const qualityValue = ewVideoPlayerGetEle(qualityEntry, ".ew-video-player-quality-value")!;
  // 无任何清晰度档位时隐藏"播放品质"入口，避免点进去是空面板
  qualityEntry.style.display = "none";

  const allPanels = [settingsMenu, speedPanel, qualityPanel];
  /**
   * 菜单从控制条向上展开，矮容器（移动端 16:9、竖屏小窗）里会超出播放器顶部被 overflow:hidden 裁掉。
   * 按控制条上方实际可用高度限制面板高度，超出部分在面板内部滚动。
   */
  const syncSettingsHeight = () => {
    const boxRect = box.getBoundingClientRect();
    const barRect = controls.getBoundingClientRect();
    const available = Math.floor(barRect.top - boxRect.top - 8);
    const maxHeight = Math.max(80, available);
    allPanels.forEach((p) => { p.style.maxHeight = maxHeight + "px"; });
  };
  const hideSettings = () => allPanels.forEach((p) => p.classList.remove("show"));
  const showPanel = (panel: HTMLElement) => {
    syncSettingsHeight();
    hideSettings();
    panel.classList.add("show");
  };
  const backToRoot = () => showPanel(settingsMenu);

  gearBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const opened = settingsMenu.classList.contains("show");
    hideSettings();
    if (!opened) {
      syncSettingsHeight();
      settingsMenu.classList.add("show");
    }
  });
  // 窗口尺寸变化 / 进出全屏后重新计算可用高度（仅菜单打开时需要）
  const syncSettingsOnResize = () => {
    if (settingsOpen()) syncSettingsHeight();
  };
  window.addEventListener("resize", syncSettingsOnResize);
  // 点菜单内部不关闭
  allPanels.forEach((p) => p.addEventListener("click", (e) => { e.stopPropagation(); }));
  // 点 box 外部关闭菜单
  const closeSettings = (e: MouseEvent) => {
    if (!box.contains(e.target as Node)) {
      hideSettings();
    }
  };
  document.addEventListener("click", closeSettings);

  // 进入二级面板 / 返回一级
  speedEntry.addEventListener("click", () => showPanel(speedPanel));
  qualityEntry.addEventListener("click", () => showPanel(qualityPanel));
  [speedPanel, qualityPanel].forEach((panel) => {
    const back = ewVideoPlayerGetEle(panel, ".ew-video-player-settings-back");
    if (back) back.addEventListener("click", backToRoot);
  });

  // 速度切换
  speedPanel.querySelectorAll(".ew-video-player-speed-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      const speed = Number((opt as HTMLElement).dataset.speed);
      v.playbackRate = speed;
      speedPanel.querySelectorAll(".ew-video-player-speed-option").forEach((o) => o.classList.remove("active"));
      opt.classList.add("active");
      speedValue.textContent = (opt as HTMLElement).textContent || "";
      backToRoot();
    });
  });

  /* ---------- 清晰度切换 ---------- */
  const markQualityActive = (activeLi: HTMLElement) => {
    qualityPanel.querySelectorAll(".ew-video-player-quality-option").forEach((o) => o.classList.remove("active"));
    activeLi.classList.add("active");
    qualityValue.textContent = activeLi.textContent || "";
    backToRoot();
  };
  /** 切到显式 qualities 中的某一档：保持进度、倍速与播放状态 */
  const applyQuality = (index: number) => {
    const q = qualityList[index];
    if (!q || index === currentQuality) return;
    const resumeAt = v.currentTime;
    const rate = v.playbackRate;
    const wasPlaying = !v.paused && !v.ended;
    v.addEventListener("loadedmetadata", () => {
      try { v.currentTime = resumeAt; } catch { /* 流未就绪时忽略 */ }
      v.playbackRate = rate;
      if (wasPlaying) {
        const p = v.play();
        if (p && typeof (p as Promise<void>).catch === "function") (p as Promise<void>).catch(() => {});
      }
    }, { once: true });
    if (isHlsSource(q.src)) {
      if (hls) {
        hls.loadSource(q.src);
      } else if (v.canPlayType("application/vnd.apple.mpegurl")) {
        v.src = q.src;
      } else {
        setupHlsSource(q.src);
      }
    } else {
      // 切回普通 mp4：若挂着 hls 实例先释放（MSE 解绑）
      if (hls) { hls.destroy(); hls = null; }
      v.src = q.src;
    }
    currentQuality = index;
  };
  /** 主 m3u8 自动档位切换：-1 恢复 ABR 自动 */
  const applyAutoLevel = (levelIndex: number) => {
    if (!hls) return;
    hls.currentLevel = levelIndex;
    currentAutoLevel = levelIndex;
  };
  /** 在"播放品质"二级面板内重建档位列表（函数声明提升，供 HLS 解析回调使用） */
  function buildQualityMenu() {
    qualityPanel.querySelectorAll(".ew-video-player-quality-option").forEach((el) => el.remove());
    const items: { text: string; active: boolean; onClick: () => void }[] = [];
    if (qualityList.length > 0) {
      qualityList.forEach((q, i) => {
        items.push({ text: q.label, active: i === currentQuality, onClick: () => applyQuality(i) });
      });
    } else if (autoLevels.length > 0) {
      items.push({ text: "自动", active: currentAutoLevel === -1, onClick: () => applyAutoLevel(-1) });
      autoLevels.forEach((lv) => {
        items.push({ text: lv.label, active: lv.index === currentAutoLevel, onClick: () => applyAutoLevel(lv.index) });
      });
    }
    // 没有任何档位：隐藏一级菜单的"播放品质"入口
    if (items.length === 0) {
      qualityEntry.style.display = "none";
      qualityValue.textContent = "";
      return;
    }
    qualityEntry.style.display = "flex";
    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "ew-video-player-quality-option" + (item.active ? " active" : "");
      li.textContent = item.text;
      li.addEventListener("click", () => {
        item.onClick();
        markQualityActive(li);
      });
      frag.appendChild(li);
    });
    qualityPanel.appendChild(frag);
    const current = items.find((item) => item.active) || items[0];
    qualityValue.textContent = current.text;
  }
  if (qualityList.length > 0) buildQualityMenu();
  // 下载
  const downloadBtn = ewVideoPlayerGetEle(settingsMenu, ".ew-video-player-settings-download");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      const a = document.createElement("a");
      // fetchAsBlob 时 blobUrl 优先级最高（拿不到真实源）
      a.href = (blobUrl as string) || v.currentSrc || finalSrc;
      a.download = "";
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  /* ---------- 全屏 ---------- */
  /** 当前全屏元素（兼容 Safari webkit 前缀） */
  const getFullscreenElement = (): Element | null =>
    document.fullscreenElement || (document as any).webkitFullscreenElement || null;
  /** 是否处于"本播放器"的全屏（多播放器场景下只有自己命中才算，避免互相误判） */
  const isOwnFullscreen = () => getFullscreenElement() === box;
  const inFullscreenMode = () => isOwnFullscreen();
  const fullscreenChange = () => {
    if (!isOwnFullscreen()) {
      box.classList.remove("ew-video-player-fullscreen-on");
      // 退出全屏：清理自动隐藏状态，恢复 CSS :hover 驱动
      clearControlsHideTimer();
      box.classList.remove("ew-video-player-controls-show");
    } else {
      box.classList.add("ew-video-player-fullscreen-on");
      // 进入全屏：先唤出控制条，3s 无交互自动隐藏
      flashControls(3000);
    }
    if (settingsOpen()) syncSettingsHeight();
  };
  document.addEventListener("fullscreenchange", fullscreenChange);
  document.addEventListener("webkitfullscreenchange", fullscreenChange);

  /* 全屏下的控制条交互策略：任何鼠标移动/触摸唤出控制条并重新计时，3s 无交互自动隐藏；
     暂停时常显，恢复播放后重新计时（非全屏仍由 CSS :hover 驱动，见 style.css）。
     监听挂在 document 上：全屏时鼠标可能移出播放器 DOM 区域，只监听 box 会收不到事件 */
  const wakeControls = () => {
    if (inFullscreenMode()) flashControls(3000);
  };
  document.addEventListener("mousemove", wakeControls, { passive: true });
  document.addEventListener("touchstart", wakeControls, { passive: true });
  v.addEventListener("pause", () => {
    if (inFullscreenMode()) {
      clearControlsHideTimer();
      box.classList.add("ew-video-player-controls-show");
    }
  });
  v.addEventListener("play", () => {
    if (inFullscreenMode()) flashControls(3000);
  });

  screenBtn.addEventListener("click", () => {
    // 全屏目标必须是播放器容器（含 video + 控制条），不能是 documentElement 或 video
    if (isOwnFullscreen()) {
      const exit = document.exitFullscreen || (document as any).webkitExitFullscreen;
      if (exit) {
        try {
          const r = exit.call(document);
          if (r && typeof r.catch === "function") r.catch(() => {});
        } catch { /* ignore */ }
      }
      return;
    }
    const request = box.requestFullscreen || (box as any).webkitRequestFullscreen;
    if (request) {
      try {
        const r = request.call(box);
        if (r && typeof r.catch === "function") (r as Promise<void>).catch(() => {});
      } catch { /* ignore */ }
    } else if ((v as any).webkitEnterFullscreen) {
      // 仅当浏览器不支持元素级全屏时才回退视频原生全屏（iPhone Safari）
      try { (v as any).webkitEnterFullscreen(); } catch { /* ignore */ }
    }
  });

  /* ---------- 自动播放（有声被拦截时静音兜底） ---------- */
  if (opts.autoplay) {
    const p = v.play();
    if (p && typeof (p as Promise<void>).catch === "function") {
      (p as Promise<void>).catch(() => {
        // 静音兜底：volumechange 事件会把静音态同步到音量图标
        v.muted = true;
        const p2 = v.play();
        if (p2 && typeof (p2 as Promise<void>).catch === "function") (p2 as Promise<void>).catch(() => {});
      });
    }
  }

  /* ---------- 返回对外接口 ---------- */
  instance = {
    el: box,
    video: v,
    play: () => { v.play(); },
    pause: () => { v.pause(); },
    toggle: togglePlay,
    addControl,
    removeControl,
    updateControl,
    destroy: () => {
      destroyed = true;
      v.pause();
      v.src = "";
      clearControlsHideTimer();
      // 释放 hls.js 实例（停止加载、解绑 MSE）
      if (hls) {
        hls.destroy();
        hls = null;
      }
      // 释放 Blob Object URL（内存回收）
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
      // 移除全局监听
      document.removeEventListener("fullscreenchange", fullscreenChange);
      document.removeEventListener("webkitfullscreenchange", fullscreenChange);
      // 自身正处于全屏时先退出，避免移除 DOM 后停留在黑屏
      if (isOwnFullscreen()) {
        const exit = document.exitFullscreen || (document as any).webkitExitFullscreen;
        if (exit) {
          try {
            const r = exit.call(document);
            if (r && typeof r.catch === "function") r.catch(() => {});
          } catch { /* ignore */ }
        }
      }
      document.removeEventListener("click", closeSettings);
      document.removeEventListener("mousemove", wakeControls);
      document.removeEventListener("touchstart", wakeControls);
      window.removeEventListener("resize", syncSettingsOnResize);
      box.removeEventListener("keydown", onKeyDown);
      box.removeEventListener("pointerdown", focusBox);
      // 把 video 元素还原到原父节点位置，整个 box 删掉；容器模式下直接移除 box
      if (box.parentNode) {
        const parent = box.parentNode;
        if (!internalVideo) parent.insertBefore(v, box);
        parent.removeChild(box);
      }
    },
  };
  return instance;
}
