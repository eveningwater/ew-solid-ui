/** 构造 EWAutoImage 时可传入的配置项 */
export interface AutoImageOptions {
  /** 宽高比（不是缩放倍数），默认 16 / 9 */
  scale?: number;
  alt?: string;
}

/** 内部使用的补全配置 */
export interface AutoImageResolvedOptions {
  scale: number;
  alt: string;
}
