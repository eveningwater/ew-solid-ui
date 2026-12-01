/**
 * ew-video-player-pro 工具函数集
 * 纯函数、无状态、可独立复用
 */

/** DOM 查询（简写） */
export function ewVideoPlayerGetEle<T extends HTMLElement = HTMLElement>(root: HTMLElement, sel: string): T | null {
  return root.querySelector(sel) as T | null;
}

/** 秒数 → "mm:ss" */
export function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec - m * 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

/** 从鼠标或触摸事件获取 pageX */
export function pageXOf(e: MouseEvent | TouchEvent): number {
  const touches = (e as TouchEvent).touches;
  return touches && touches.length ? touches[0].pageX : (e as MouseEvent).pageX;
}

/** 获取元素相对于文档左侧的偏移（含滚动） */
export function pageLeftOf(el: HTMLElement): number {
  return el.getBoundingClientRect().left + (window.pageXOffset || 0);
}

/** 判断当前是否处于全屏 */
export function isFullscreen(): boolean {
  const doc = document as Document & { webkitFullscreenElement?: Element };
  return !!(document.fullscreenElement || doc.webkitFullscreenElement);
}

/**
 * 通用滑块绑定（进度条 / 音量条共用）
 *
 * @param slider    可拖拽的小圆点
 * @param bar       整条轨道（click 也可跳转）
 * @param fill      已填充部分
 * @param radius    滑块半径（用于计算中心点）
 * @param onChange  值变化回调
 *                  - 无 liveLabel：value ∈ [0, 1] 归一化比例
 *                  - 有 liveLabel：value 为目标时间（秒）
 * @param liveLabel 可选：实时显示 label（进度条用），其 parentElement 需挂载 duration
 */
export function bindSlider(
  slider: HTMLElement,
  bar: HTMLElement & { _videoDuration?: number },
  fill: HTMLElement,
  radius: number,
  onChange: (value: number, preview: boolean) => void,
  liveLabel?: HTMLElement
) {
  let dragging = false;
  let grabOffset = 0;
  /** 本次按下后是否发生过拖动 */
  let moved = false;
  /** 拖拽结束后吞掉紧随其后的合成 click，避免滑块回跳 */
  let suppressClick = false;

  const show = (x: number) => {
    const max = bar.clientWidth - radius;
    if (x < -radius || x > max) return;
    slider.style.left = x + "px";
    fill.style.width = x + radius + "px";
    const ratio = (x + radius) / bar.clientWidth;
    if (liveLabel) {
      const duration = bar._videoDuration ?? 0;
      const target = duration * ratio;
      liveLabel.textContent = formatTime(target);
      onChange(target, true);
    } else {
      onChange(ratio, true);
    }
  };

  const onMove = (e: MouseEvent | TouchEvent) => {
    if (!dragging) return;
    moved = true;
    show(pageXOf(e) - grabOffset);
  };

  const onUp = () => {
    if (dragging && moved) {
      // 浏览器会在 mouseup 后立即补发 click：吞掉它；若未派发（抬起在轨道外）则下一拍自动复位
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
    dragging = false;
    document.removeEventListener("mousemove", onMove as EventListener);
    document.removeEventListener("mouseup", onUp);
    document.removeEventListener("touchmove", onMove as EventListener);
    document.removeEventListener("touchend", onUp);
  };

  slider.addEventListener("mousedown", (e) => {
    dragging = true;
    moved = false;
    grabOffset = pageXOf(e) - (pageLeftOf(bar) + parseFloat(slider.style.left || "0"));
    document.addEventListener("mousemove", onMove as EventListener);
    document.addEventListener("mouseup", onUp);
    e.preventDefault();
  });
  slider.addEventListener("touchstart", (e) => {
    dragging = true;
    moved = false;
    grabOffset = pageXOf(e) - (pageLeftOf(bar) + parseFloat(slider.style.left || "0"));
    document.addEventListener("touchmove", onMove as EventListener, { passive: true });
    document.addEventListener("touchend", onUp);
  }, { passive: true });

  bar.addEventListener("click", (e) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    // 直接点在滑块上不跳转（滑块用于拖动，避免误跳）
    if (e.target === slider) return;
    show(pageXOf(e) - pageLeftOf(bar) - radius);
  });
}
