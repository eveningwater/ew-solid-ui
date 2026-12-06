/**
 * ew-video-player-pro 入口
 *
 * 调用方需同时引入 CSS（单独文件，JS 不自动注入）：
 *   import 'ew-video-player-pro/dist/style.css';
 *   import { createPlayer, formatTime, ... } from 'ew-video-player-pro';
 */
import { createPlayer } from "./Player";
import type { PlayerControl, PlayerOptions, PlayerInstance, PlayerQuality } from "./Player";
export { createPlayer };
export type { PlayerControl, PlayerOptions, PlayerInstance, PlayerQuality };

// 工具函数也暴露出去，调用方可以单独使用
export {
  bindSlider,
  ewVideoPlayerGetEle,
  formatTime,
  isFullscreen,
  pageLeftOf,
  pageXOf,
} from "./util";

// 兼容 window 全局调用（UMD 打包后可用）
declare global {
  interface Window {
    EwVideoPlayer?: {
      createPlayer: (target: HTMLElement | string, options: PlayerOptions) => PlayerInstance | null;
    };
    createEwVideoPlayer?: (target: HTMLElement | string, options: PlayerOptions) => PlayerInstance | null;
  }
}
