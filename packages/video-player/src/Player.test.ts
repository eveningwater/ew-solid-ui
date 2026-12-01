import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPlayer } from "./Player";

// Mock hls.js：记录所有实例，手工触发 MANIFEST_PARSED
const hlsState = vi.hoisted(() => ({ instances: [] as any[] }));
vi.mock("hls.js", () => ({
  default: class MockHls {
    static isSupported() {
      return true;
    }
    static Events = { MANIFEST_PARSED: "hlsManifestParsed" };
    levels: { height?: number; bitrate?: number }[] = [];
    currentLevel = -1;
    handlers: Record<string, (() => void)[]> = {};
    loadSource = vi.fn();
    attachMedia = vi.fn();
    destroy = vi.fn();
    constructor() {
      hlsState.instances.push(this);
    }
    on(ev: string, fn: () => void) {
      (this.handlers[ev] ||= []).push(fn);
    }
    emit(ev: string) {
      (this.handlers[ev] || []).forEach((f) => f());
    }
  },
}));

function makeContainer() {
  const el = document.createElement("div");
  document.body.appendChild(el);
  return el;
}

/** 等待动态 import("hls.js") 完成实例化 */
async function waitHls(count = 1) {
  await vi.waitFor(() => {
    expect(hlsState.instances.length).toBeGreaterThanOrEqual(count);
  });
}

beforeEach(() => {
  hlsState.instances.length = 0;
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("键盘方向键快进快退", () => {
  function setup(step?: number) {
    const c = makeContainer();
    const p = createPlayer(c, { src: "key.mp4", ...(step === undefined ? {} : { seekStep: step }) })!;
    Object.defineProperty(p.video, "duration", { value: 100, configurable: true });
    p.video.currentTime = 10;
    return p;
  }

  it("ArrowRight / ArrowLeft 按默认 5 秒步长跳转", () => {
    const p = setup();
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBeCloseTo(15);
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBeCloseTo(10);
  });

  it("Shift + 方向键使用 15 秒大步长", () => {
    const p = setup();
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBeCloseTo(25);
  });

  it("不会越过 0 与总时长", () => {
    const p = setup();
    p.video.currentTime = 2;
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBe(0);
    p.video.currentTime = 99;
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true, bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBeLessThanOrEqual(99.95);
  });

  it("焦点在输入框时不劫持方向键", () => {
    const p = setup();
    const input = document.createElement("input");
    p.el.appendChild(input);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBe(10);
  });

  it("seekStep 传 0 可关闭快捷键", () => {
    const p = setup(0);
    p.el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    expect(p.video.currentTime).toBe(10);
  });
});

describe("createPlayer 基础", () => {
  it("无 src 返回 null", () => {
    expect(createPlayer(makeContainer(), {})).toBeNull();
  });

  it("容器模式：自动创建 video 并铺满，容器 static 转 relative", () => {
    const box = makeContainer();
    // happy-dom 的 getComputedStyle 只能读到内联样式，显式置 static 模拟真实默认态
    box.style.position = "static";
    const p = createPlayer(box, { src: "https://x.test/a.mp4" })!;
    expect(p).not.toBeNull();
    expect(box.querySelector(".ew-video-player > video")).not.toBeNull();
    expect(box.style.position).toBe("relative");
    expect(p.video.getAttribute("src")).toBe("https://x.test/a.mp4");
  });

  it("传入已有 video 元素：回退元素自带 src", () => {
    const v = document.createElement("video");
    v.setAttribute("src", "https://x.test/own.mp4");
    const box = makeContainer();
    box.appendChild(v);
    const p = createPlayer(v, {});
    expect(p).not.toBeNull();
    expect(p!.video.currentSrc || p!.video.getAttribute("src")).toContain("own.mp4");
  });

  it("音量越界收敛到 0~1", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", volume: 5 })!;
    expect(p.video.volume).toBe(1);
  });

  it("destroy 移除播放器 DOM", () => {
    const box = makeContainer();
    const p = createPlayer(box, { src: "https://x.test/a.mp4" })!;
    p.destroy();
    expect(box.querySelector(".ew-video-player")).toBeNull();
  });
});

describe("设置菜单", () => {
  it("齿轮切换菜单显隐，一级项展开二级面板，倍速切换更新 playbackRate 与选中态", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4" })!;
    const gear = p.el.querySelector(".ew-video-player-gear") as HTMLElement;
    const menu = p.el.querySelector(".ew-video-player-settings") as HTMLElement;
    const speedPanel = p.el.querySelector('.ew-video-player-settings-sub[data-panel="speed"]') as HTMLElement;
    expect(menu.classList.contains("show")).toBe(false);
    gear.click();
    expect(menu.classList.contains("show")).toBe(true);

    // 一级菜单固定三个入口，具体选项默认不展开
    expect(menu.querySelectorAll(".ew-video-player-settings-entry").length).toBe(3);
    (menu.querySelector(".ew-video-player-speed-entry") as HTMLElement).click();
    expect(speedPanel.classList.contains("show")).toBe(true);
    expect(menu.classList.contains("show")).toBe(false);

    const li = speedPanel.querySelector('[data-speed="1.5"]') as HTMLElement;
    li.click();
    expect(p.video.playbackRate).toBe(1.5);
    expect(li.classList.contains("active")).toBe(true);
    expect(speedPanel.querySelector('[data-speed="1"]')!.classList.contains("active")).toBe(false);
    // 选完回到一级菜单，并回填当前值
    expect(menu.classList.contains("show")).toBe(true);
    expect(menu.querySelector(".ew-video-player-speed-value")!.textContent).toBe("1.5x");
  });
});

describe("音量控制", () => {
  const clickAt = (el: HTMLElement, pageX: number) => {
    const e = new MouseEvent("click", { bubbles: true });
    Object.defineProperty(e, "pageX", { value: pageX });
    el.dispatchEvent(e);
  };

  it("静音按钮：以 video 真实状态为准，取消静音恢复之前音量", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", volume: 0.7 })!;
    const btn = p.el.querySelector(".ew-video-player-audio-button") as HTMLElement;
    expect(btn.classList.contains("ew-video-player-audio-mute")).toBe(false);
    btn.click();
    expect(p.video.muted).toBe(true);
    expect(btn.classList.contains("ew-video-player-audio-mute")).toBe(true);
    btn.click();
    expect(p.video.muted).toBe(false);
    expect(p.video.volume).toBeCloseTo(0.7);
    expect(btn.classList.contains("ew-video-player-audio-mute")).toBe(false);
  });

  it("点击音量条：解除静音并设置音量（修复 autoplay 静音后拖不动、没声音）", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", volume: 0.7 })!;
    const btn = p.el.querySelector(".ew-video-player-audio-button") as HTMLElement;
    const audioBox = p.el.querySelector(".ew-video-player-audio-box") as HTMLElement;
    p.video.muted = true; // 模拟 autoplay 被拦截后的静音兜底
    btn.classList.add("ew-video-player-audio-mute");
    Object.defineProperty(audioBox, "clientWidth", { value: 100, configurable: true });
    clickAt(audioBox, 56); // x = 56-6 = 50 → ratio = (50+6)/100 = 0.56
    expect(p.video.muted).toBe(false);
    expect(p.video.volume).toBeCloseTo(0.56, 1);
    expect(btn.classList.contains("ew-video-player-audio-mute")).toBe(false);
  });

  it("外部静音改动（volumechange）自动同步图标", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", volume: 0.7 })!;
    const btn = p.el.querySelector(".ew-video-player-audio-button") as HTMLElement;
    p.video.muted = true;
    p.video.dispatchEvent(new Event("volumechange"));
    expect(btn.classList.contains("ew-video-player-audio-mute")).toBe(true);
  });
});

describe("全屏控制条自动隐藏", () => {
  const setFullscreenElement = (el: Element | null) => {
    Object.defineProperty(document, "fullscreenElement", { value: el, configurable: true });
  };

  it("进入全屏唤出控制条，3s 无交互自动隐藏；mousemove 重新唤出；退出全屏恢复 hover", () => {
    vi.useFakeTimers();
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4" })!;
    // 模拟播放中
    Object.defineProperty(p.video, "paused", { value: false, configurable: true });

    setFullscreenElement(p.el);
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(p.el.classList.contains("ew-video-player-fullscreen-on")).toBe(true);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(true);

    // 3s 无交互自动隐藏
    vi.advanceTimersByTime(3100);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(false);

    // mousemove 重新唤出并重新计时
    p.el.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(true);
    vi.advanceTimersByTime(3100);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(false);

    // 退出全屏：恢复 hover 驱动
    setFullscreenElement(null);
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(p.el.classList.contains("ew-video-player-fullscreen-on")).toBe(false);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(false);
    vi.useRealTimers();
  });

  it("全屏下暂停时控制条常显不自动隐藏", () => {
    vi.useFakeTimers();
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4" })!;
    // happy-dom 默认 paused = true
    setFullscreenElement(p.el);
    document.dispatchEvent(new Event("fullscreenchange"));
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(true);
    vi.advanceTimersByTime(8000);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(true);
    setFullscreenElement(null);
    vi.useRealTimers();
  });

  it("全屏下控制条隐藏后，点击画面先唤出控制条而不是切换播放", () => {
    vi.useFakeTimers();
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4" })!;
    // 模拟播放中
    Object.defineProperty(p.video, "paused", { value: false, configurable: true });
    const pause = vi.spyOn(p.video, "pause");

    setFullscreenElement(p.el);
    document.dispatchEvent(new Event("fullscreenchange"));
    vi.advanceTimersByTime(3100);
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(false);

    // 点击画面：先找回控制条，不切换播放状态
    p.video.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(p.el.classList.contains("ew-video-player-controls-show")).toBe(true);
    expect(pause).not.toHaveBeenCalled();

    // 控制条已显示时再点画面：恢复正常的播放/暂停行为
    p.video.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(pause).toHaveBeenCalled();

    setFullscreenElement(null);
    vi.useRealTimers();
  });
});

describe("自定义控制按钮", () => {
  const makePlayer = (customControls: any[]) =>
    createPlayer(makeContainer(), { src: "https://x.test/a.mp4", customControls })!;

  it("按传入顺序渲染，点击回调拿到播放器实例，纯文本按钮显示文案", () => {
    const onClick = vi.fn();
    const p = makePlayer([
      { id: "fav", title: "收藏", icon: "<svg></svg>", onClick },
      { id: "queue", title: "播放队列", label: "队列" },
    ]);
    const btns = p.el.querySelectorAll(".ew-video-player-extra .ew-video-player-extra-btn");
    expect(btns.length).toBe(2);
    expect((btns[0] as HTMLElement).dataset.control).toBe("fav");
    expect((btns[1] as HTMLElement).dataset.control).toBe("queue");
    expect((btns[0] as HTMLElement).innerHTML).toBe("<svg></svg>");
    expect((btns[1] as HTMLElement).textContent).toBe("队列");

    (btns[0] as HTMLElement).click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toBe(p);
  });

  it("addControl / updateControl / removeControl 支持动态增删改", () => {
    const p = makePlayer([{ id: "fav", title: "收藏" }]);
    const fav = () => p.el.querySelector('[data-control="fav"]') as HTMLElement;

    p.updateControl("fav", { active: true });
    expect(fav().classList.contains("ew-video-player-extra-active")).toBe(true);

    p.addControl({ id: "queue", label: "队列" });
    expect(p.el.querySelector('[data-control="queue"]')).not.toBeNull();
    // 同 id 再添加等价于更新，不产生重复按钮
    p.addControl({ id: "queue", label: "队列2" });
    expect(p.el.querySelectorAll('[data-control="queue"]').length).toBe(1);
    expect((p.el.querySelector('[data-control="queue"]') as HTMLElement).textContent).toBe("队列2");

    p.removeControl("fav");
    expect(p.el.querySelector('[data-control="fav"]')).toBeNull();
  });

  it("visible:false 隐藏按钮，updateControl 可重新显示", () => {
    const p = makePlayer([{ id: "share", title: "分享", visible: false }]);
    const btn = () => p.el.querySelector('[data-control="share"]') as HTMLElement;
    expect(btn().style.display).toBe("none");
    p.updateControl("share", { visible: true });
    expect(btn().style.display).toBe("");
  });
});


describe("protected 模式", () => {
  it("禁右键、controlsList 防下载、隐藏下载菜单项", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", protected: true })!;
    expect(p.video.getAttribute("controlsList")).toContain("nodownload");
    expect(p.el.classList.contains("ew-video-player-protected")).toBe(true);
    const evt = new MouseEvent("contextmenu", { cancelable: true });
    p.video.dispatchEvent(evt);
    expect(evt.defaultPrevented).toBe(true);
  });

  it("loadedmetadata 后移除 DOM 上的 src 属性", () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", protected: true })!;
    p.video.dispatchEvent(new Event("loadedmetadata"));
    expect(p.video.getAttribute("src")).toBeNull();
  });
});

describe("fetchAsBlob 模式", () => {
  it("fetch 成 Blob 后 video.src 为 blob 地址，destroy 时释放", async () => {
    const createUrl = vi.fn(() => "blob:mock-url");
    const revokeUrl = vi.fn();
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: createUrl, revokeObjectURL: revokeUrl }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }));

    const p = createPlayer(makeContainer(), { src: "https://x.test/a.mp4", fetchAsBlob: true })!;
    await vi.waitFor(() => {
      expect(p.video.getAttribute("src")).toBe("blob:mock-url");
    });
    // 加载期间 DOM 不暴露真实地址
    expect(p.el.innerHTML).not.toContain("a.mp4");
    p.destroy();
    expect(revokeUrl).toHaveBeenCalledWith("blob:mock-url");
  });
});

describe("HLS：显式 qualities", () => {
  const qualities = [
    { label: "1080P", src: "https://x.test/v/1080.m3u8", default: true },
    { label: "720P", src: "https://x.test/v/720.m3u8" },
  ];

  it("默认档地址加载，二级面板含全部档位且默认档选中", async () => {
    const p = createPlayer(makeContainer(), { qualities })!;
    await waitHls();
    expect(hlsState.instances[0].loadSource).toHaveBeenCalledWith("https://x.test/v/1080.m3u8");

    const options = p.el.querySelectorAll(".ew-video-player-quality-option");
    expect(options.length).toBe(2);
    expect(options[0].textContent).toBe("1080P");
    expect(options[0].classList.contains("active")).toBe(true);
    // 一级菜单的"播放品质"回填当前档位
    expect(p.el.querySelector(".ew-video-player-quality-value")!.textContent).toBe("1080P");
  });

  it("切换档位：复用 hls 实例 loadSource 新地址并更新选中态", async () => {
    const p = createPlayer(makeContainer(), { qualities })!;
    await waitHls();
    const options = p.el.querySelectorAll(".ew-video-player-quality-option");
    (options[1] as HTMLElement).click();
    expect(hlsState.instances[0].loadSource).toHaveBeenLastCalledWith("https://x.test/v/720.m3u8");
    expect(options[1].classList.contains("active")).toBe(true);
    expect(options[0].classList.contains("active")).toBe(false);
  });

  it("destroy 释放 hls 实例", async () => {
    const p = createPlayer(makeContainer(), { qualities })!;
    await waitHls();
    p.destroy();
    expect(hlsState.instances[0].destroy).toHaveBeenCalled();
  });
});

describe("HLS：主 m3u8 自动档位", () => {
  it("解析出多档后自动生成清晰度菜单（含自动档）", async () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/master.m3u8" })!;
    // 菜单在 manifest 解析前不存在
    expect(p.el.querySelector(".ew-video-player-quality-option")).toBeNull();
    await waitHls();
    const hls = hlsState.instances[0];
    hls.levels = [{ height: 1080 }, { height: 720 }, { bitrate: 400_000 }];
    hls.emit("hlsManifestParsed");

    const options = p.el.querySelectorAll(".ew-video-player-quality-option");
    expect(options.length).toBe(4); // 自动 + 3 档
    expect(options[0].textContent).toBe("自动");
    expect(options[0].classList.contains("active")).toBe(true);
    expect(options[1].textContent).toBe("1080P");
    expect(options[3].textContent).toBe("391kbps"); // 无 height 时回退码率（400000/1024≈391）
  });

  it("手动选档写 currentLevel，自动档恢复 -1", async () => {
    const p = createPlayer(makeContainer(), { src: "https://x.test/master.m3u8" })!;
    await waitHls();
    const hls = hlsState.instances[0];
    hls.levels = [{ height: 1080 }, { height: 720 }];
    hls.emit("hlsManifestParsed");

    const options = p.el.querySelectorAll(".ew-video-player-quality-option");
    (options[2] as HTMLElement).click(); // 720P → levels[1]
    expect(hls.currentLevel).toBe(1);
    expect(options[2].classList.contains("active")).toBe(true);
    (options[0] as HTMLElement).click(); // 回到自动
    expect(hls.currentLevel).toBe(-1);
  });

  it("Safari 原生 HLS：直接赋 src，不实例化 hls.js", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "canPlayType").mockReturnValue("maybe");
    const p = createPlayer(makeContainer(), { src: "https://x.test/master.m3u8" })!;
    await new Promise((r) => setTimeout(r, 20));
    expect(hlsState.instances.length).toBe(0);
    expect(p.video.getAttribute("src")).toBe("https://x.test/master.m3u8");
  });
});
