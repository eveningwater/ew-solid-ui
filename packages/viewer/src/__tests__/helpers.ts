import { vi } from "vitest";

/** 等待图片测量与异步渲染完成 */
export function flush(ms = 60): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface FakeImageInstance {
  onload: (() => void) | null;
  onerror: (() => void) | null;
  naturalWidth: number;
  naturalHeight: number;
  src: string;
}

/**
 * 用可控的 Image 替换真实实现：
 * - 地址里的 `img-N` 决定加载耗时（序号越小越慢），用于验证乱序加载
 * - 地址里包含 `bad` 时触发 onerror
 */
export function installFakeImage() {
  class FakeImage implements FakeImageInstance {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    naturalWidth = 0;
    naturalHeight = 0;
    private source = "";

    get src() {
      return this.source;
    }

    set src(value: string) {
      this.source = value;
      if (value.includes("bad")) {
        setTimeout(() => this.onerror?.(), 0);
        return;
      }
      const matched = /img-(\d+)/.exec(value);
      const index = matched ? Number(matched[1]) : 0;
      this.naturalWidth = 100 + index * 10;
      this.naturalHeight = 50;
      setTimeout(() => this.onload?.(), Math.max(0, 3 - index) * 5);
    }
  }
  const stub = vi.fn(() => new FakeImage());
  vi.stubGlobal("Image", stub);
}
