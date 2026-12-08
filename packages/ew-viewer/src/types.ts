export type EWViewerParamItem = string | HTMLImageElement;
export type EWViewerParam = EWViewerParamItem | EWViewerParamItem[];

/** 构造 EWViewer 时可传入的全部配置项 */
export interface EWViewerOptions {
  img: EWViewerParam;
  closeTime?: number;
  imageRatio?: number;
  isClickOutside?: boolean;
  showCloseBtn?: boolean;
  showCloseBtnIcon?: string;
  container?: HTMLElement | string;
  previewMode?: "bg" | "img";
  /** 预览模式：default 完整工具条；minimal 极简，只保留遮罩与图片，点击遮罩即可关闭 */
  mode?: "default" | "minimal";
  zoomOnWheeling?: boolean;
  minImageRatio?: number;
  maxImageRatio?: number;
  autoSize?: boolean;
  showToolBar?: boolean;
  zoomInIcon?: string;
  zoomOutIcon?: string;
  flipLeftIcon?: string;
  flipRightIcon?: string;
  rotateLeftIcon?: string;
  rotateRightIcon?: string;
  oneToOneIcon?: string;
  currentImageIndex?: number;
  autoOpen?: boolean;
  minRotate?: number;
  maxRotate?: number;
  resetIcon?: string;
  prevIcon?: string;
  nextIcon?: string;
  playIcon?: string;
  pauseIcon?: string;
  fullscreenIcon?: string;
  loop?: boolean;
  interval?: number;
  /** 预览层 z-index，默认 2000，也可用 CSS 变量 --ew-viewer-z-index 覆盖 */
  zIndex?: number;
}

export type EWViewerOptionsUnion = EWViewerOptions | EWViewerParam;

/** 每张图片的尺寸与变换状态，下标与图片列表严格一一对应 */
export interface ImageMeta {
  naturalWidth: number;
  naturalHeight: number;
  scaleWidth: number;
  scaleHeight: number;
  scaleX: number;
  scaleY: number;
  rotate: number;
}

/** 全屏 API 带浏览器前缀的 Document 类型 */
export interface EWViewerDocument extends Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
  mozCancelFullScreen?: () => void;
  msExitFullscreen?: () => void;
  documentElement: HTMLElement & {
    webkitRequestFullscreen?: () => void;
    mozRequestFullScreen?: () => void;
    msRequestFullscreen?: () => void;
  };
}
