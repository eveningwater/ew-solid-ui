/**
 * ew-audio-player 工具函数集
 * 纯函数、无状态、可独立复用
 */

/** DOM 查询（简写） */
export function ewAudioPlayerGetEle<T extends HTMLElement = HTMLElement>(root: HTMLElement, sel: string): T | null {
  return root.querySelector(sel) as T | null;
}

/** 秒数 → "mm:ss" */
export function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec - m * 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

/** LRC 歌词行 */
export interface LrcLine {
  time: number;
  text: string;
}

/**
 * 解析 LRC 文本：
 * - 支持一行多个时间标签（[mm:ss.xx][mm:ss.xx] 文本）
 * - 毫秒位 2 位（厘秒）/ 3 位（毫秒）都兼容
 * - 忽略 [ti:][ar:] 等元信息行与空行
 * - 返回按时间升序的数组
 */
export function parseLrc(lrc: string): LrcLine[] {
  const out: LrcLine[] = [];
  const timeRe = /\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
  for (const raw of String(lrc || "").split(/\r?\n/)) {
    const stamps: number[] = [];
    let m: RegExpExecArray | null;
    timeRe.lastIndex = 0;
    while ((m = timeRe.exec(raw)) !== null) {
      const ms = m[3] ? Number(m[3].padEnd(3, "0")) : 0;
      stamps.push(Number(m[1]) * 60 + Number(m[2]) + ms / 1000);
    }
    const text = raw.replace(timeRe, "").trim();
    if (!stamps.length || !text) continue;
    for (const t of stamps) out.push({ time: t, text });
  }
  return out.sort((a, b) => a.time - b.time);
}

/**
 * 通用滑块绑定（音量条用）
 *
 * @param slider   可拖拽的小圆点
 * @param bar      整条轨道（click 也可跳转）
 * @param fill     已填充部分
 * @param radius   滑块半径（用于计算中心点）
 * @param onChange 值变化回调，value ∈ [0, 1] 归一化比例
 */
export function bindSlider(
  slider: HTMLElement,
  bar: HTMLElement,
  fill: HTMLElement,
  radius: number,
  onChange: (value: number) => void
) {
  let dragging = false;
  let grabOffset = 0;

  const pageXOf = (e: MouseEvent | TouchEvent): number => {
    const touches = (e as TouchEvent).touches;
    return touches && touches.length ? touches[0].pageX : (e as MouseEvent).pageX;
  };
  const pageLeftOf = (el: HTMLElement): number =>
    el.getBoundingClientRect().left + (window.pageXOffset || 0);

  const show = (x: number) => {
    const w = bar.clientWidth || 0;
    if (w <= 0) return;
    const max = w - radius;
    if (x < -radius || x > max) return;
    slider.style.left = x + "px";
    fill.style.width = Math.min(x + radius, w) + "px";
    onChange(Math.min(1, Math.max(0, (x + radius) / w)));
  };

  const onMove = (e: MouseEvent | TouchEvent) => {
    if (!dragging) return;
    show(pageXOf(e) - grabOffset);
  };
  const onUp = () => {
    dragging = false;
    document.removeEventListener("mousemove", onMove as EventListener);
    document.removeEventListener("mouseup", onUp);
    document.removeEventListener("touchmove", onMove as EventListener);
    document.removeEventListener("touchend", onUp);
  };

  slider.addEventListener("mousedown", (e) => {
    dragging = true;
    grabOffset = pageXOf(e) - (pageLeftOf(bar) + parseFloat(slider.style.left || "0"));
    document.addEventListener("mousemove", onMove as EventListener);
    document.addEventListener("mouseup", onUp);
    e.preventDefault();
  });
  slider.addEventListener("touchstart", (e) => {
    dragging = true;
    grabOffset = pageXOf(e) - (pageLeftOf(bar) + parseFloat(slider.style.left || "0"));
    document.addEventListener("touchmove", onMove as EventListener, { passive: true });
    document.addEventListener("touchend", onUp);
  }, { passive: true });

  bar.addEventListener("click", (e) => {
    show(pageXOf(e) - pageLeftOf(bar) - radius);
  });
}
