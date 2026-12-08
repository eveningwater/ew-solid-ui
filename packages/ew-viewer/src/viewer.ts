import {
  $,
  $$,
  addClass,
  checkContainer,
  extend,
  handleClassName,
  isBoolean,
  isBrowser,
  isDom,
  isNumber,
  isObject,
  isString,
  isValidNumber,
  logger,
  on,
  removeClass,
} from "./internal/utils";
import {
  addIcon,
  arrowLeftIcon,
  arrowRightIcon,
  closeIcon,
  flipLeftIcon,
  flipRightIcon,
  fullscreenIcon,
  oneToOneIcon,
  pauseIcon,
  playIcon,
  reduceIcon,
  resetIcon,
  rotateLeftIcon,
  rotateRightIcon,
} from "./icons";
import {
  createElement,
  escapeAttribute,
  handleTemplate,
  toCssUrl,
} from "./internal/template";
import type {
  EWViewerDocument,
  EWViewerOptions,
  EWViewerOptionsUnion,
  EWViewerParamItem,
  ImageMeta,
} from "./types";

/** 滑动过渡时长（ms），与 viewer.css 中 .ew-viewer-track 的 transition 保持一致 */
const SLIDE_DURATION = 450;
const CLOSE_ROLES = new Set([
  "mask",
  "content",
  "footer",
  "title",
  "toolbar",
  "thumb",
  "close",
]);

/** 内部使用的补全配置，所有字段在构造时都有确定值 */
interface ViewerConfig {
  container?: HTMLElement | string;
  isClickOutside: boolean;
  previewMode: "bg" | "img";
  mode: "default" | "minimal";
  showCloseBtn: boolean;
  showCloseBtnIcon: string;
  closeTime: number;
  zoomOnWheeling: boolean;
  autoSize: boolean;
  minImageRatio: number;
  maxImageRatio: number;
  showToolBar: boolean;
  zoomInIcon: string;
  zoomOutIcon: string;
  oneToOneIcon: string;
  currentImageIndex: number;
  autoOpen: boolean;
  flipLeftIcon: string;
  flipRightIcon: string;
  rotateLeftIcon: string;
  rotateRightIcon: string;
  resetIcon: string;
  prevIcon: string;
  nextIcon: string;
  fullscreenIcon: string;
  playIcon: string;
  pauseIcon: string;
  minRotate: number;
  maxRotate: number;
  loop: boolean;
  imageRatio?: number;
  interval?: number;
  zIndex: number;
}

const DEFAULT_CONFIG: ViewerConfig = {
  isClickOutside: true,
  previewMode: "bg",
  mode: "default",
  showCloseBtn: true,
  showCloseBtnIcon: closeIcon(handleClassName("ew-viewer-close-icon")),
  closeTime: 200,
  zoomOnWheeling: true,
  autoSize: true,
  minImageRatio: 0.1,
  maxImageRatio: 1,
  showToolBar: true,
  zoomInIcon: addIcon(handleClassName("ew-viewer-zoom-in-icon")),
  zoomOutIcon: reduceIcon(handleClassName("ew-viewer-zoom-out-icon")),
  oneToOneIcon: oneToOneIcon(handleClassName("ew-viewer-one-to-one-icon")),
  currentImageIndex: 0,
  autoOpen: false,
  flipLeftIcon: flipLeftIcon(handleClassName("ew-viewer-flip-left-icon")),
  flipRightIcon: flipRightIcon(handleClassName("ew-viewer-flip-right-icon")),
  rotateLeftIcon: rotateLeftIcon(handleClassName("ew-viewer-rotate-left-icon")),
  rotateRightIcon: rotateRightIcon(
    handleClassName("ew-viewer-rotate-right-icon")
  ),
  resetIcon: resetIcon(handleClassName("ew-viewer-reset-icon")),
  prevIcon: arrowLeftIcon(handleClassName("ew-viewer-prev-icon")),
  nextIcon: arrowRightIcon(handleClassName("ew-viewer-next-icon")),
  fullscreenIcon: fullscreenIcon(handleClassName("ew-viewer-fullscreen-icon")),
  playIcon: playIcon(handleClassName("ew-viewer-play-icon")),
  pauseIcon: pauseIcon(handleClassName("ew-viewer-pause-icon")),
  minRotate: -Infinity,
  maxRotate: Infinity,
  loop: true,
  zIndex: 2000,
};

/** 合并配置，忽略值为 undefined 的键，避免用户显式传 undefined 时覆盖默认值 */
function mergeConfig<T extends object>(base: T, patch?: object | null): T {
  if (!patch) {
    return extend({}, base) as T;
  }
  const source = patch as Record<string, unknown>;
  const defined: Record<string, unknown> = {};
  Object.keys(source).forEach((key) => {
    if (source[key] !== undefined) {
      defined[key] = source[key];
    }
  });
  return extend({}, base, defined) as T;
}

/** 把图片入参统一成 src 字符串 */
function toImageSource(item: EWViewerParamItem): string | null {
  if (isString(item)) {
    return item.trim() || null;
  }
  if (isDom(item)) {
    const el = item as HTMLImageElement;
    const src = el.getAttribute?.("src") ?? el.src;
    return src || null;
  }
  return null;
}

/** 加载图片并读取原始尺寸；加载失败返回 null，作为“无效图片”的唯一判定入口 */
function measure(src: string): Promise<ImageMeta | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        scaleWidth: 0,
        scaleHeight: 0,
        scaleX: 0,
        scaleY: 0,
        rotate: 0,
      });
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function normalizeRatio(value?: number): number {
  const ratio = Number(value);
  return isValidNumber(ratio) && ratio > 0 && ratio <= 1 ? ratio : 0.9;
}

function fullscreenElementOf(doc: EWViewerDocument): Element | null {
  return (
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement ||
    null
  );
}

/** 通过 data-ew-role 定位事件来源，替代原来的 className 字符串匹配 */
function roleOf(target: EventTarget | null): string | null {
  const el = target as HTMLElement | null;
  const owner = el?.closest?.("[data-ew-role]") as HTMLElement | null;
  return owner?.getAttribute("data-ew-role") ?? null;
}

class EWViewer {
  config: ViewerConfig = mergeConfig(DEFAULT_CONFIG);
  options?: EWViewerOptionsUnion;
  imageDataList: string[] = [];
  imageStyle: ImageMeta[] = [];
  currentImageIndex = 0;
  computedImageRatio = 0.9;
  wheeling = false;
  isClickZoomIn = false;
  isClickZoomOut = false;
  isClickOneToOne = false;
  fullScreenStatus = false;
  isPlaying = false;
  $dom: Record<string, HTMLElement | null> = {};

  private ac: AbortController | null = null;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private carouselTimer: ReturnType<typeof setTimeout> | null = null;
  private rafId: number | null = null;
  private pendingOpen: { time?: number } | null = null;
  private seq = 0;
  /** 轨道位移位置：0 为首图前置克隆位，1 ~ n 为真实图片，n + 1 为尾图后继克隆位 */
  private slidePos = 1;

  constructor(options: EWViewerOptionsUnion) {
    if (!isBrowser) {
      logger.warn("EWViewer 只能在浏览器环境中使用");
      return;
    }
    this.computedImageRatio = normalizeRatio(this.config.imageRatio);
    this.reload(options);
  }

  /** 依次完成“解析入参 → 注入样式 → 渲染”，并用序号丢弃过期的异步结果 */
  private reload(options: EWViewerOptionsUnion) {
    const token = ++this.seq;
    void this.init(options).then((ok) => {
      if (token !== this.seq || !ok) {
        return;
      }
      void this.render();
    });
  }

  private async resolveImages(items: EWViewerParamItem[]): Promise<boolean> {
    const sources = items
      .map(toImageSource)
      .filter((item): item is string => !!item);
    if (sources.length === 0) {
      logger.warn("传入的图片地址不合法");
      return false;
    }
    const metas = await Promise.all(sources.map(measure));
    const list: string[] = [];
    const styles: ImageMeta[] = [];
    metas.forEach((meta, index) => {
      if (!meta) {
        logger.warn(`图片加载失败，已忽略：${sources[index]}`);
        return;
      }
      list.push(sources[index]);
      styles.push(meta);
    });
    if (list.length === 0) {
      return false;
    }
    this.imageDataList = list;
    this.imageStyle = styles;
    const index = this.config.currentImageIndex;
    this.currentImageIndex =
      isValidNumber(index) && index >= 0 && index < list.length ? index : 0;
    return true;
  }

  /** 解析入参：字符串 / img 元素 / 数组 / 配置对象，返回是否拿到可用图片 */
  async init(options: EWViewerOptionsUnion): Promise<boolean> {
    if (isString(options) || isDom(options)) {
      return this.resolveImages([options as EWViewerParamItem]);
    }
    if (Array.isArray(options)) {
      return this.resolveImages(options as EWViewerParamItem[]);
    }
    if (isObject(options)) {
      const { img, ...rest } = options as EWViewerOptions;
      this.config = mergeConfig(this.config, rest);
      this.validateRatio();
      this.computedImageRatio = normalizeRatio(this.config.imageRatio);
      if (img === undefined || img === null) {
        logger.warn("未提供 img 参数");
        return false;
      }
      return this.resolveImages(Array.isArray(img) ? img : [img]);
    }
    logger.warn("传入的参数不合法");
    return false;
  }

  private validateRatio() {
    const { minImageRatio, maxImageRatio } = this.config;
    if (!this.rangeRation(minImageRatio)) {
      this.config.minImageRatio = 0.1;
      logger.warn("minImageRatio 应在 0 到 1 之间");
    }
    if (!this.rangeRation(maxImageRatio)) {
      this.config.maxImageRatio = 1;
      logger.warn("maxImageRatio 应在 0 到 1 之间");
    }
    if (this.config.minImageRatio > this.config.maxImageRatio) {
      logger.warn("minImageRatio 不应大于 maxImageRatio");
    }
  }

  rangeRation(ratio?: number) {
    if (!isNumber(ratio)) {
      return false;
    }
    return ratio >= 0 && ratio <= 1;
  }

  async render(): Promise<void> {
    this.teardown();
    const container = checkContainer(this.config.container);
    const meta = this.currentMeta();
    if (!container || !meta) {
      return;
    }
    const {
      previewMode,
      showCloseBtnIcon,
    } = this.config;
    // 极简模式只保留遮罩与图片，工具条、缩略图、标题和关闭按钮一律不渲染
    // Minimal mode keeps the mask and image only; toolbar, thumbnails, title and close button are skipped
    const minimal = this.config.mode === "minimal";
    const showCloseBtn = minimal ? false : this.config.showCloseBtn;
    const showToolBar = minimal ? false : this.config.showToolBar;
    const currentImage = this.imageDataList[this.currentImageIndex] ?? "";
    const ratioText = `${Math.floor(this.computedImageRatio * 100)}%`;
    const hasMultiple = this.imageDataList.length > 1;

    const zoomButtonTemplate = `
      <div class="ew-viewer-zoom-in" data-ew-role="zoom-in">${
        this.config.zoomInIcon
      }</div>
      <div class="ew-viewer-zoom-out" data-ew-role="zoom-out">${
        this.config.zoomOutIcon
      }</div>
      <div class="ew-viewer-one-to-one" data-ew-role="one-to-one">${
        this.config.oneToOneIcon
      }</div>
      <div class="ew-viewer-reset" data-ew-role="reset">${
        this.config.resetIcon
      }</div>
      <div class="ew-viewer-fullscreen" data-ew-role="fullscreen">${
        this.config.fullscreenIcon
      }</div>
      ${handleTemplate(
        hasMultiple,
        `<div class="ew-viewer-prev" data-ew-role="prev">${this.config.prevIcon}</div>`
      )}
      ${handleTemplate(
        hasMultiple,
        `<div class="ew-viewer-play" data-ew-role="play">${
          this.isPlaying ? this.config.pauseIcon : this.config.playIcon
        }</div>`
      )}
      ${handleTemplate(
        hasMultiple,
        `<div class="ew-viewer-next" data-ew-role="next">${this.config.nextIcon}</div>`
      )}
      <div class="ew-viewer-rotate-left" data-ew-role="rotate-left">${
        this.config.rotateLeftIcon
      }</div>
      <div class="ew-viewer-rotate-right" data-ew-role="rotate-right">${
        this.config.rotateRightIcon
      }</div>
      <div class="ew-viewer-flip-horizontal" data-ew-role="flip-horizontal">${
        this.config.flipLeftIcon
      }</div>
      <div class="ew-viewer-flip-vertical" data-ew-role="flip-vertical">${
        this.config.flipRightIcon
      }</div>
    `;

    const slideTemplate = (item: string, index: number, clone = false) => `
      <div class="ew-viewer-img-box${handleClassName(
        index === this.currentImageIndex ? "show" : ""
      )}" data-index="${index}" data-ew-role="image"${
        clone ? ' data-clone="true"' : ""
      }>
        ${
          previewMode === "bg"
            ? `<div class="ew-viewer-bg-img" data-ew-src="${escapeAttribute(
                item
              )}"></div>`
            : `<img src="${escapeAttribute(
                item
              )}" class="ew-viewer-img" />`
        }
      </div>`;

    const imgListTemplate = this.imageDataList
      .map((item, index) => slideTemplate(item, index))
      .join("");
    // 首尾各放一个克隆位，配合轨道位移实现无缝循环
    const trackTemplate = `<div class="ew-viewer-track">
      ${handleTemplate(
        hasMultiple,
        slideTemplate(
          this.imageDataList[this.imageDataList.length - 1],
          this.imageDataList.length - 1,
          true
        )
      )}
      ${imgListTemplate}
      ${handleTemplate(
        hasMultiple,
        slideTemplate(this.imageDataList[0], 0, true)
      )}
    </div>`;

    const imgThumbListTemplate = this.imageDataList
      .map(
        (item, index) =>
          `<img src="${escapeAttribute(
            item
          )}" class="ew-viewer-thumb-img${handleClassName(
            index === this.currentImageIndex ? "active" : ""
          )}" data-index="${index}"/>`
      )
      .join("");

    const footerTemplate = `<div class="ew-viewer-footer" data-ew-role="footer">
          <div class="ew-viewer-title" data-ew-role="title"></div>
          ${handleTemplate(
            showToolBar,
            `<div class="ew-viewer-button" data-ew-role="toolbar">${zoomButtonTemplate}</div>`
          )}
          ${handleTemplate(
            hasMultiple,
            `<div class="ew-viewer-thumb" data-ew-role="thumb">${imgThumbListTemplate}</div>`
          )}
        </div>`;

    const root = createElement<HTMLElement>(`<div class="ew-viewer${
      minimal ? " ew-viewer--minimal" : ""
    } hidden">
      <div class="ew-viewer-mask" data-ew-role="mask">
        <div class="ew-viewer-content" data-ew-role="content">${trackTemplate}</div>
        ${handleTemplate(
          !minimal,
          `<div class="ew-viewer-tooltip-ratio hidden" data-ew-role="tooltip">${ratioText}</div>`
        )}
        ${handleTemplate(!minimal, footerTemplate)}
        ${handleTemplate(
          showCloseBtn,
          `<span class="ew-viewer-close-btn" data-ew-role="close">${showCloseBtnIcon}</span>`
        )}
      </div>
    </div>`);
    if (!root) {
      return;
    }
    if (isValidNumber(this.config.zIndex)) {
      root.style.setProperty("--ew-viewer-z-index", `${this.config.zIndex}`);
    }
    container.appendChild(root);

    // 只在本次创建的根节点内查询，避免同容器多实例互相命中
    this.$dom.$el = root;
    this.$dom.$viewerContentElement = $(".ew-viewer-content", root);
    this.$dom.$viewerTrackElement = $(".ew-viewer-track", root);
    this.$dom.$viewerRatioTooltipElement = $(".ew-viewer-tooltip-ratio", root);
    this.$dom.$viewerToolbarElement = $(".ew-viewer-button", root);
    this.$dom.$viewerThumbElement = $(".ew-viewer-thumb", root);
    this.$dom.$viewerTitleElement = $(".ew-viewer-title", root);
    if (this.$dom.$viewerTitleElement) {
      // 标题只当文本写入，文件名里的标签不会变成节点
      this.$dom.$viewerTitleElement.textContent = `${this.getImageNameFromURL(
        currentImage
      )}(${meta.naturalWidth} x ${meta.naturalHeight})`;
    }
    if (previewMode === "bg") {
      // 背景图通过 CSSOM 赋值，地址里的引号无法逃出 url()
      $$<HTMLElement>(".ew-viewer-bg-img", root).forEach((element) => {
        const src = element.dataset.ewSrc;
        if (src) {
          element.style.backgroundImage = toCssUrl(src);
        }
      });
    }

    this.slidePos = this.indexToPos(this.currentImageIndex);
    this.setTrackPosition(this.slidePos, false);

    this.bindEvent();

    const pending = this.pendingOpen;
    this.pendingOpen = null;
    if (pending) {
      this.open(pending.time);
    } else if (this.config.autoOpen) {
      this.open();
    }
  }

  private bindEvent() {
    const el = this.$dom.$el;
    if (!el) {
      return;
    }
    this.ac = new AbortController();
    const { signal } = this.ac;
    on(el, "click", this.handleRootClick, { signal });
    if (this.config.autoSize) {
      on(window, "resize", this.handleResize, { signal });
    }
    if (this.config.zoomOnWheeling && this.config.mode !== "minimal") {
      on(el, "wheel", this.handleWheel, { signal });
    }
    const toolbar = this.$dom.$viewerToolbarElement;
    if (toolbar) {
      on(toolbar, "click", this.handleToolbarClick, { signal });
    }
    const thumb = this.$dom.$viewerThumbElement;
    if (thumb) {
      on(thumb, "click", this.handleThumbClick, { signal });
    }
  }

  private handleRootClick = (e: Event) => {
    const role = roleOf(e.target);
    if (role === "fullscreen") {
      return;
    }
    if (this.fullScreenStatus) {
      this.exitFullscreen();
      this.fullScreenStatus = false;
      return;
    }
    if (this.config.isClickOutside && role !== null && CLOSE_ROLES.has(role)) {
      this.close();
    }
  };

  private handleResize = () => {
    if (this.rafId !== null) {
      return;
    }
    if (typeof requestAnimationFrame !== "function") {
      this.setImageStyle();
      return;
    }
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.setImageStyle();
    });
  };

  private handleWheel = (e: Event) => {
    e.preventDefault();
    if (this.wheeling) {
      return;
    }
    this.wheeling = true;
    this.setTimer(() => {
      this.wheeling = false;
    }, 150);
    this.viewedImageHandler((e as WheelEvent).deltaY < 0);
  };

  private handleThumbClick = (e: Event) => {
    e.stopPropagation();
    const target = e.target as HTMLElement | null;
    if (!target?.className?.includes?.("ew-viewer-thumb-img")) {
      return;
    }
    const index = Number(target.getAttribute("data-index"));
    if (!isValidNumber(index)) {
      return;
    }
    this.currentImageIndex = index;
    this.changeThumbImage();
    this.slideTo(index);
    this.setImageStyle();
  };

  private handleToolbarClick = (e: Event) => {
    const meta = this.currentMeta();
    if (!meta) {
      return;
    }
    const { minRotate, maxRotate } = this.config;
    switch (roleOf(e.target)) {
      case "zoom-in":
        if (this.isClickZoomIn) {
          return;
        }
        this.isClickZoomIn = true;
        this.setTimer(() => {
          this.isClickZoomIn = false;
        }, 50);
        this.viewedImageHandler(true);
        break;
      case "zoom-out":
        if (this.isClickZoomOut) {
          return;
        }
        this.isClickZoomOut = true;
        this.setTimer(() => {
          this.isClickZoomOut = false;
        }, 50);
        this.viewedImageHandler(false);
        break;
      case "one-to-one": {
        if (this.isClickOneToOne) {
          return;
        }
        this.isClickOneToOne = true;
        this.setTimer(() => {
          this.isClickOneToOne = false;
        }, 50);
        this.viewedImageHandler(this.computedImageRatio === 1 ? 0.5 : 1);
        break;
      }
      case "rotate-left":
        meta.rotate -= 90;
        if (isNumber(minRotate) && minRotate !== -Infinity && meta.rotate <= minRotate) {
          meta.rotate = minRotate;
        }
        this.setImageStyle();
        break;
      case "rotate-right":
        meta.rotate += 90;
        if (
          isNumber(maxRotate) &&
          maxRotate !== Infinity &&
          meta.rotate >= maxRotate
        ) {
          meta.rotate = maxRotate;
        }
        this.setImageStyle();
        break;
      case "flip-horizontal":
        meta.scaleX = meta.scaleX === -1 ? 0 : -1;
        this.setImageStyle();
        break;
      case "flip-vertical":
        meta.scaleY = meta.scaleY === -1 ? 0 : -1;
        this.setImageStyle();
        break;
      case "reset":
        this.resetImage();
        break;
      case "prev":
        this.manualGo(-1);
        break;
      case "next":
        this.manualGo(1);
        break;
      case "fullscreen":
        this.fullScreenStatus = !this.fullScreenStatus;
        if (this.fullScreenStatus) {
          this.requestFullscreen();
        } else {
          this.exitFullscreen();
        }
        break;
      case "play":
        this.togglePlay();
        break;
      default:
        break;
    }
  };

  private currentMeta(): ImageMeta | null {
    return this.imageStyle[this.currentImageIndex] ?? null;
  }

  private get interval() {
    const value = Number(this.config.interval);
    return isValidNumber(value) && value > 0 ? value : 5000;
  }

  private setTimer(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
  }

  private teardown() {
    this.ac?.abort();
    this.ac = null;
    this.clearTimers();
    this.carouselTimer = null;
    if (this.rafId !== null) {
      if (typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = null;
    }
    this.$dom.$el?.remove();
    this.$dom = {};
  }

  private stopCarousel() {
    if (this.carouselTimer === null) {
      return;
    }
    clearTimeout(this.carouselTimer);
    this.timers.delete(this.carouselTimer);
    this.carouselTimer = null;
  }

  /** 真实下标对应的轨道位置：多图时前面有首图克隆位，单图没有克隆位 */
  private indexToPos(index: number) {
    return this.imageDataList.length > 1 ? index + 1 : 0;
  }

  /** 把轨道整体平移到指定位置；animate 为 false 时无声跳转，用于首尾无缝衔接 */
  private setTrackPosition(pos: number, animate: boolean) {
    const track = this.$dom.$viewerTrackElement;
    if (!track) {
      return;
    }
    this.slidePos = pos;
    const offset = pos === 0 ? "0" : `${-pos * 100}%`;
    const transform = `translate3d(${offset}, 0, 0)`;
    if (animate) {
      track.style.removeProperty("transition");
      track.style.transform = transform;
      return;
    }
    track.style.transition = "none";
    track.style.transform = transform;
    void track.offsetWidth;
    track.style.removeProperty("transition");
  }

  /** 滑到指定下标；delta 用于判断是否走了首尾循环，从而选择克隆位作为落点 */
  private slideTo(index: number, delta?: number) {
    const length = this.imageDataList.length;
    if (length <= 1) {
      return;
    }
    // 若上一次还停在克隆位，先无声归位，避免这次滑动跨越整条轨道
    if (this.slidePos === 0) {
      this.setTrackPosition(length, false);
    } else if (this.slidePos === length + 1) {
      this.setTrackPosition(1, false);
    }
    let pos = index + 1;
    if (delta !== undefined && delta > 0 && index === 0) {
      pos = length + 1;
    } else if (delta !== undefined && delta < 0 && index === length - 1) {
      pos = 0;
    }
    this.setTrackPosition(pos, true);
    // 动画结束后把克隆位换回真实位，视觉上完全一致但位移基准归位
    this.setTimer(() => {
      if (this.slidePos === 0) {
        this.setTrackPosition(length, false);
      } else if (this.slidePos === length + 1) {
        this.setTrackPosition(1, false);
      }
    }, SLIDE_DURATION + 50);
  }

  private startCarousel() {
    this.stopCarousel();
    const step = () => {
      this.go(1);
      this.carouselTimer = this.setTimer(step, this.interval);
    };
    this.carouselTimer = this.setTimer(step, this.interval);
  }

  private go(delta: number) {
    const length = this.imageDataList.length;
    if (length === 0) {
      return;
    }
    const prevIndex = this.currentImageIndex;
    let index = this.currentImageIndex + delta;
    const loop = this.config.loop || this.isPlaying;
    if (index < 0) {
      index = loop ? length - 1 : 0;
    }
    if (index > length - 1) {
      index = loop ? 0 : length - 1;
    }
    this.currentImageIndex = index;
    this.changeThumbImage();
    void this.setImageStyle();
    if (index !== prevIndex) {
      this.slideTo(index, delta);
    }
  }

  private manualGo(delta: number) {
    this.go(delta);
    if (this.isPlaying) {
      this.startCarousel();
    }
  }

  private togglePlay() {
    this.isPlaying = !this.isPlaying;
    const toolbar = this.$dom.$viewerToolbarElement;
    const playButton = toolbar
      ? ($(".ew-viewer-play", toolbar) as HTMLElement | null)
      : null;
    if (playButton) {
      playButton.innerHTML = this.isPlaying
        ? this.config.pauseIcon
        : this.config.playIcon;
    }
    if (this.isPlaying) {
      this.startCarousel();
    } else {
      this.stopCarousel();
    }
  }

  /** 按当前缩放比例计算某张图片在预览区内的显示尺寸 */
  private imageSize(meta: ImageMeta, contentEl: HTMLElement) {
    const { offsetWidth: width, offsetHeight: height } = contentEl;
    const imgAspectRatio = meta.naturalWidth / meta.naturalHeight;
    let resizeWidth = width;
    let resizeHeight = height;
    if (height * imgAspectRatio > width) {
      resizeHeight = width / imgAspectRatio;
    } else {
      resizeWidth = height * imgAspectRatio;
    }
    return {
      width: Math.min(
        resizeWidth * this.computedImageRatio,
        meta.naturalWidth
      ),
      height: Math.min(
        resizeHeight * this.computedImageRatio,
        meta.naturalHeight
      ),
    };
  }

  private scaleImageCallback() {
    const contentEl = this.$dom.$viewerContentElement;
    const meta = this.currentMeta();
    if (!contentEl || !meta) {
      return;
    }
    const { width, height } = this.imageSize(meta, contentEl);
    meta.scaleWidth = width;
    meta.scaleHeight = height;
    const tooltip = this.$dom.$viewerRatioTooltipElement;
    if (tooltip) {
      tooltip.textContent = `${Math.floor(this.computedImageRatio * 100)}%`;
    }
  }

  async setImageStyle(status = true) {
    const contentEl = this.$dom.$viewerContentElement;
    const meta = this.currentMeta();
    if (!contentEl || !meta) {
      return;
    }
    if (status) {
      this.scaleImageCallback();
    }
    const track = this.$dom.$viewerTrackElement;
    const boxes = track ? ([...track.children] as HTMLElement[]) : [];
    boxes.forEach((box) => {
      const index = Number(box.getAttribute("data-index"));
      const item = this.imageStyle[index];
      const img = box.firstElementChild as HTMLElement | null;
      if (!item || !img) {
        return;
      }
      if (index === this.currentImageIndex) {
        addClass(box, "show");
      } else {
        removeClass(box, "show");
      }
      const { width, height } = this.imageSize(item, contentEl);
      img.style.width = `${width}px`;
      img.style.height = `${height}px`;
      if (this.config.previewMode === "bg") {
        img.style.backgroundSize = `${width}px ${height}px`;
      }
      img.style.removeProperty("transform");
      const transform = `${
        item.rotate !== 0 ? `rotate(${item.rotate}deg)` : ""
      } ${item.scaleX !== 0 ? `scaleX(${item.scaleX})` : ""} ${
        item.scaleY !== 0 ? `scaleY(${item.scaleY})` : ""
      }`.trim();
      if (transform) {
        img.style.transform = transform;
      }
    });
    const titleEl = this.$dom.$viewerTitleElement;
    if (titleEl) {
      const currentImage = this.imageDataList[this.currentImageIndex] ?? "";
      titleEl.textContent = `${this.getImageNameFromURL(currentImage)}(${
        meta.naturalWidth
      } x ${meta.naturalHeight})`;
    }
  }

  getImageNameFromURL(url: string) {
    return isString(url)
      ? decodeURIComponent(url.replace(/^.*\//, "").replace(/[?&#].*$/, ""))
      : "";
  }

  computedImageRatioHandler(status: boolean) {
    const { minImageRatio, maxImageRatio } = this.config;
    const delta = status ? 1 : -1;
    const ratio =
      this.computedImageRatio +
      delta * (Math.floor(Math.random() * 100) / 1000);
    this.computedImageRatio = Math.max(
      minImageRatio,
      Math.min(ratio, maxImageRatio)
    );
  }

  viewedImageHandler(value: boolean | number) {
    if (isBoolean(value)) {
      this.computedImageRatioHandler(value);
    } else {
      this.computedImageRatio = value;
    }
    this.toggleTooltip(true);
    this.setTimer(() => this.toggleTooltip(false), 1000);
    void this.setImageStyle();
  }

  changeThumbImage() {
    const thumbEl = this.$dom.$viewerThumbElement;
    if (!thumbEl) {
      return;
    }
    const children = [...thumbEl.children] as HTMLImageElement[];
    children.forEach((item) => {
      const index = Number(item.getAttribute("data-index"));
      if (index === this.currentImageIndex) {
        addClass(item, "active");
      } else {
        removeClass(item, "active");
      }
    });
  }

  private getFullscreenTarget(): HTMLElement | null {
    const contentEl = this.$dom.$viewerContentElement;
    if (!contentEl) {
      return null;
    }
    return $(".ew-viewer-img-box.show", contentEl) as HTMLElement | null;
  }

  requestFullscreen() {
    const target = this.getFullscreenTarget();
    const doc = (target?.ownerDocument ?? document) as EWViewerDocument;
    if (fullscreenElementOf(doc)) {
      return;
    }
    const root = doc.documentElement;
    if (typeof root.requestFullscreen === "function") {
      void root.requestFullscreen();
    } else if (typeof root.webkitRequestFullscreen === "function") {
      root.webkitRequestFullscreen();
    } else if (typeof root.mozRequestFullScreen === "function") {
      root.mozRequestFullScreen();
    } else if (typeof root.msRequestFullscreen === "function") {
      root.msRequestFullscreen();
    }
  }

  exitFullscreen() {
    const target = this.getFullscreenTarget();
    const doc = (target?.ownerDocument ?? document) as EWViewerDocument;
    if (!fullscreenElementOf(doc)) {
      return;
    }
    if (typeof doc.exitFullscreen === "function") {
      void doc.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === "function") {
      doc.webkitExitFullscreen();
    } else if (typeof doc.mozCancelFullScreen === "function") {
      doc.mozCancelFullScreen();
    } else if (typeof doc.msExitFullscreen === "function") {
      doc.msExitFullscreen();
    }
  }

  resetImage() {
    this.computedImageRatio = normalizeRatio(this.config.imageRatio);
    const meta = this.currentMeta();
    if (!meta) {
      return;
    }
    meta.rotate = 0;
    meta.scaleX = 0;
    meta.scaleY = 0;
    void this.setImageStyle();
  }

  toggleTooltip(status: boolean) {
    const tooltip = this.$dom.$viewerRatioTooltipElement;
    if (!tooltip) {
      return;
    }
    this.setTimer(() => {
      addClass(tooltip, status ? "show" : "hidden");
      removeClass(tooltip, status ? "hidden" : "show");
    }, 100);
  }

  baseToggle(status: boolean, time?: number) {
    const { closeTime } = this.config;
    const el = this.$dom.$el;
    if (!el) {
      return;
    }
    this.setTimer(
      () => {
        addClass(el, status ? "show" : "hidden");
        removeClass(el, status ? "hidden" : "show");
      },
      time || closeTime
    );
  }

  async close(time?: number) {
    this.resetImage();
    this.stopCarousel();
    this.isPlaying = false;
    this.baseToggle(false, time);
  }

  viewImage(index?: number) {
    if (
      isNumber(index) &&
      index >= 0 &&
      index <= this.imageDataList.length - 1
    ) {
      this.currentImageIndex = index;
    }
    this.open();
  }

  open(time?: number) {
    if (!this.$dom.$el) {
      this.pendingOpen = { time };
      return;
    }
    this.changeThumbImage();
    this.setTrackPosition(this.indexToPos(this.currentImageIndex), false);
    void this.setImageStyle();
    this.baseToggle(true, time);
  }

  /** 用最新入参重建整个预览层 */
  update() {
    if (!this.options) {
      return;
    }
    this.reload(this.options);
  }

  /** 完整销毁：解绑监听、清空定时器、移除节点，可重复调用 */
  destroy() {
    this.teardown();
    this.isPlaying = false;
    this.fullScreenStatus = false;
    this.pendingOpen = null;
  }
}

export default EWViewer;

export type InstanceViewer = InstanceType<typeof EWViewer>;
