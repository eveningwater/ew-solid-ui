/**
 * ew-audio-player 入口
 *
 * 调用方需同时引入 CSS（单独文件，JS 不自动注入）：
 *   import 'ew-audio-player/dist/style.css';
 *   import { createAudioPlayer, formatTime, parseLrc, ... } from 'ew-audio-player';
 */
import { createAudioPlayer } from "./Player";
import type { AudioPlayerOptions, AudioPlayerInstance, AudioTrack, PlayMode } from "./Player";
export { createAudioPlayer };
export type { AudioPlayerOptions, AudioPlayerInstance, AudioTrack, PlayMode };

// 工具函数也暴露出去，调用方可以单独使用
export { bindSlider, ewAudioPlayerGetEle, formatTime, parseLrc } from "./util";
export type { LrcLine } from "./util";

// 兼容 window 全局调用（UMD 打包后可用）
declare global {
  interface Window {
    EwAudioPlayer?: {
      createAudioPlayer: (target: HTMLElement | string, options: AudioPlayerOptions) => AudioPlayerInstance | null;
    };
    createEwAudioPlayer?: (target: HTMLElement | string, options: AudioPlayerOptions) => AudioPlayerInstance | null;
  }
}
