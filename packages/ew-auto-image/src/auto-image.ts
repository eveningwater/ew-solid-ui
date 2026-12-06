import {
  $,
  checkContainer,
  getRect,
  isBrowser,
  logger,
  on,
} from "./internal/utils";
import { createElement } from "./internal/template";
import type { AutoImageOptions, AutoImageResolvedOptions } from "./types";

const DEFAULT_OPTIONS: AutoImageResolvedOptions = {
  scale: 16 / 9,
  alt: "图片加载中",
};

/** 合并配置，忽略值为 undefined 的键，避免显式传 undefined 时覆盖默认值 */
function mergeOptions(
  base: AutoImageResolvedOptions,
  patch?: AutoImageOptions
): AutoImageResolvedOptions {
  const merged: AutoImageResolvedOptions = { ...base };
  if (!patch) {
    return merged;
  }
  Object.keys(patch).forEach((key) => {
    const value = (patch as Record<string, unknown>)[key];
    if (value !== undefined) {
      (merged as unknown as Record<string, unknown>)[key] = value;
    }
  });
  return merged;
}

class EWAutoImage {
  container!: HTMLElement;
  url = "";
  options: AutoImageResolvedOptions = mergeOptions(DEFAULT_OPTIONS);
  $dom: Record<string, HTMLElement | null> = {};

  private ac: AbortController | null = null;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;
  private rendered = false;

  constructor(
    url?: string,
    options: AutoImageOptions = {},
    container?: HTMLElement | string
  ) {
    if (!isBrowser) {
      logger.warn("EWAutoImage 只能在浏览器环境中使用");
      return;
    }
    if (!url) {
      logger.warn("需要传入图片地址");
    }
    this.url = url ?? "";
    this.options = mergeOptions(DEFAULT_OPTIONS, options);
    this.container = checkContainer(container);
    this.render();
  }

  /** 渲染长图裁剪结构；只在自身根节点内查询，同容器多实例互不影响 */
  render() {
    if (this.rendered) {
      return;
    }
    const { scale } = this.options;
    const el = createElement<HTMLElement>(`
      <div class="ew-auto-image-item">
        <div class="ew-auto-image-item-preview">
          <div class="ew-auto-image-item-full" style="padding-bottom:calc(100% / ${scale})">
            <img class="ew-auto-image-item-full-img" />
          </div>
          <div class="ew-auto-image-item-show">
            <img class="ew-auto-image-item-full-img" />
            <div class="ew-auto-image-item-full-long-progress"></div>
          </div>
        </div>
      </div>
    `);
    if (!el) {
      return;
    }
    const preview = $(".ew-auto-image-item-preview", el);
    this.$dom = {
      $el: el,
      $imageItemPreview: preview,
      previewFullImg: preview
        ? $(".ew-auto-image-item-full-img", preview)
        : null,
      $fullImg: $(".ew-auto-image-item-show > .ew-auto-image-item-full-img", el),
      $fullProgress: $(".ew-auto-image-item-full-long-progress", el),
    };
    this.syncSource();
    this.container.appendChild(el);
    this.rendered = true;
    this.bindEvent();
  }

  private syncSource() {
    const { url, options } = this;
    [this.$dom.previewFullImg, this.$dom.$fullImg].forEach((img) => {
      if (!img) {
        return;
      }
      img.setAttribute("src", url);
      img.setAttribute("alt", options.alt);
    });
  }

  private bindEvent() {
    const preview = this.$dom.$imageItemPreview;
    const fullImg = this.$dom.$fullImg;
    const progress = this.$dom.$fullProgress;
    const el = this.$dom.$el;
    if (!preview || !fullImg || !progress || !el) {
      return;
    }
    this.ac = new AbortController();
    const { signal } = this.ac;
    const toPercent = (value: number) =>
      Math.min(100, Math.max(0, Math.ceil(Number(value.toFixed(2)))));
    const handleMove = (e: MouseEvent) => {
      const { width, left, height, top } = getRect(el);
      const x = toPercent(((e.clientX - left) / width) * 100);
      const y = toPercent(((e.clientY - top) / height) * 100);
      // 长图在固定框内二维平移：横向位置对应图片横向偏移，纵向位置对应纵向偏移
      fullImg.style.objectPosition = `${x}% ${y}%`;
      fullImg.style.display = "block";
      progress.style.width = `${y}%`;
    };
    on(
      preview,
      "mouseenter",
      (e: Event) => handleMove(e as MouseEvent),
      { signal }
    );
    on(
      preview,
      "mousemove",
      (e: Event) => handleMove(e as MouseEvent),
      { signal }
    );
    on(
      preview,
      "mouseleave",
      () => {
        if (this.leaveTimer !== null) {
          clearTimeout(this.leaveTimer);
        }
        this.leaveTimer = setTimeout(() => {
          this.leaveTimer = null;
          fullImg.style.display = "none";
          fullImg.style.objectPosition = "0 0";
          progress.style.width = "0";
        }, 100);
      },
      { signal }
    );
  }

  /** 更新图片地址与配置，同时同步内部 url */
  update(url: string, options: AutoImageOptions = {}) {
    this.url = url;
    this.options = mergeOptions(this.options, options);
    const paddingChild = this.$dom.$imageItemPreview
      ?.firstElementChild as HTMLElement | null;
    if (paddingChild) {
      paddingChild.style.paddingBottom = `calc(100% / ${this.options.scale})`;
    }
    this.syncSource();
  }

  /** 解绑监听、清除定时器并移除节点 */
  destroy() {
    this.ac?.abort();
    this.ac = null;
    if (this.leaveTimer !== null) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }
    this.$dom.$el?.remove();
    this.$dom = {};
    this.rendered = false;
  }
}

export default EWAutoImage;

export type InstanceAutoImage = InstanceType<typeof EWAutoImage>;
