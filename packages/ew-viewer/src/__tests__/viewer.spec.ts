import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EWViewer from "../viewer";
import type { EWViewerOptionsUnion } from "../types";
import { flush, installFakeImage } from "./helpers";

let container: HTMLDivElement;
const instances: EWViewer[] = [];

function create(options: EWViewerOptionsUnion) {
  const viewer = new EWViewer(options);
  instances.push(viewer);
  return viewer;
}

beforeEach(() => {
  installFakeImage();
  document.body.innerHTML = "";
  container = document.createElement("div");
  container.className = "main";
  document.body.appendChild(container);
});

afterEach(() => {
  instances.forEach((viewer) => viewer.destroy());
  instances.length = 0;
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EWViewer 入参解析", () => {
  it("支持字符串、img 元素、数组与配置对象四种形式", async () => {
    const single = create("img-0.png");
    await flush();
    expect(single.imageDataList).toEqual(["img-0.png"]);

    const img = document.createElement("img");
    img.setAttribute("src", "img-1.png");
    const element = create(img);
    await flush();
    expect(element.imageDataList).toEqual(["img-1.png"]);

    const list = create({
      img: ["img-0.png", "img-1.png", "bad.png"],
      container,
      previewMode: "img",
    });
    await flush();
    expect(list.imageDataList).toEqual(["img-0.png", "img-1.png"]);

    const object = create({
      img: "img-2.png",
      container,
      previewMode: "img",
    });
    await flush();
    expect(object.imageDataList).toEqual(["img-2.png"]);
  });

  it("全部图片无效时不渲染节点", async () => {
    const viewer = create({ img: "bad.png", container, previewMode: "img" });
    await flush();
    expect(viewer.imageDataList).toEqual([]);
    expect(container.querySelectorAll(".ew-viewer").length).toBe(0);
  });

  it("乱序加载时尺寸与图片按下标严格对齐", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png", "img-2.png"],
      container,
      previewMode: "img",
    });
    await flush();
    expect(viewer.imageStyle.map((item) => item.naturalWidth)).toEqual([
      100, 110, 120,
    ]);
  });

  it("图片地址与标题按文本处理，不注入属性或节点", async () => {
    const src = 'img-0.png" onerror="window.__viewerXss=1';
    const viewer = create({ img: [src], container, previewMode: "img" });
    await flush();

    const root = viewer.$dom.$el!;
    const image = root.querySelector(".ew-viewer-img") as HTMLImageElement;
    expect(image.getAttribute("src")).toBe(src);
    expect(root.querySelector("[onerror]")).toBeNull();

    const title = root.querySelector(".ew-viewer-title")!;
    expect(title.textContent).toContain(src);
    expect(title.querySelector("img")).toBeNull();
    expect(
      (window as unknown as { __viewerXss?: number }).__viewerXss
    ).toBeUndefined();
  });
});

describe("EWViewer 渲染与多实例", () => {
  it("同容器两个实例各自持有独立根节点", async () => {
    const first = create({ img: ["img-0.png"], container, previewMode: "img" });
    const second = create({ img: ["img-1.png"], container, previewMode: "img" });
    await flush();
    const roots = container.querySelectorAll(".ew-viewer");
    expect(roots.length).toBe(2);
    expect(first.$dom.$el).not.toBe(second.$dom.$el);
    expect(first.$dom.$el?.isConnected).toBe(true);
    expect(second.$dom.$el?.isConnected).toBe(true);
  });

  it("update 连续调用不会让状态数组增长、也不会残留旧节点", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png"],
      container,
      previewMode: "img",
    });
    await flush();
    for (let index = 0; index < 3; index++) {
      viewer.update();
      await flush();
    }
    expect(viewer.imageStyle.length).toBe(2);
    expect(viewer.imageDataList.length).toBe(2);
    expect(container.querySelectorAll(".ew-viewer").length).toBe(1);
  });

  it("open / viewImage / close 切换索引与显隐类名", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png"],
      container,
      previewMode: "img",
    });
    await flush();
    const root = viewer.$dom.$el!;
    viewer.viewImage(1);
    await flush(260);
    expect(viewer.currentImageIndex).toBe(1);
    expect(root.classList.contains("show")).toBe(true);

    const thumbs = viewer.$dom.$viewerThumbElement!.children;
    expect((thumbs[1] as HTMLElement).classList.contains("active")).toBe(true);

    viewer.close(1);
    await flush(20);
    expect(root.classList.contains("hidden")).toBe(true);
  });

  it("点击图片不会关闭、点击图片外的空白会关闭", async () => {
    const viewer = create({
      img: ["img-0.png"],
      container,
      previewMode: "img",
    });
    await flush();
    const root = viewer.$dom.$el!;
    viewer.open(1);
    await flush(20);

    const image = root.querySelector(".ew-viewer-img") as HTMLElement;
    image.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush(20);
    expect(root.classList.contains("hidden")).toBe(false);

    // 图片框不参与命中，空白处的点击落到轨道/内容层
    // The image box does not take hits, so blank clicks land on the track/content
    const track = root.querySelector(".ew-viewer-track") as HTMLElement;
    track.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush(260);
    expect(root.classList.contains("hidden")).toBe(true);
  });
});

describe("EWViewer 极简模式", () => {
  it("只渲染遮罩与图片，不渲染工具条、缩略图、标题与关闭按钮", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png"],
      container,
      previewMode: "img",
      mode: "minimal",
    });
    await flush();

    const root = viewer.$dom.$el!;
    expect(root.classList.contains("ew-viewer--minimal")).toBe(true);
    expect(root.querySelector(".ew-viewer-mask")).not.toBeNull();
    expect(root.querySelector(".ew-viewer-img")).not.toBeNull();
    expect(root.querySelector(".ew-viewer-footer")).toBeNull();
    expect(root.querySelector(".ew-viewer-title")).toBeNull();
    expect(root.querySelector(".ew-viewer-button")).toBeNull();
    expect(root.querySelector(".ew-viewer-thumb")).toBeNull();
    expect(root.querySelector(".ew-viewer-tooltip-ratio")).toBeNull();
    expect(root.querySelector(".ew-viewer-close-btn")).toBeNull();
  });

  it("点击遮罩关闭，点击图片不关闭", async () => {
    const viewer = create({
      img: ["img-0.png"],
      container,
      previewMode: "img",
      mode: "minimal",
    });
    await flush();
    const root = viewer.$dom.$el!;
    viewer.open(1);
    await flush(20);

    const image = root.querySelector(".ew-viewer-img") as HTMLElement;
    image.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush(20);
    expect(root.classList.contains("hidden")).toBe(false);

    const mask = root.querySelector(".ew-viewer-mask") as HTMLElement;
    mask.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await flush(260);
    expect(root.classList.contains("hidden")).toBe(true);
  });
});

describe("EWViewer 生命周期", () => {
  it("destroy 后移除节点、解绑监听并清空定时器", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png"],
      container,
      previewMode: "img",
    });
    await flush();
    const root = viewer.$dom.$el!;
    viewer.open(1);
    await flush(20);
    expect(root.classList.contains("show")).toBe(true);

    viewer.destroy();
    expect(root.isConnected).toBe(false);
    expect(container.querySelectorAll(".ew-viewer").length).toBe(0);
    expect((viewer as unknown as { timers: Set<unknown> }).timers.size).toBe(0);
    expect((viewer as unknown as { ac: unknown }).ac).toBeNull();

    // 销毁后 resize 不再触发任何异常或副作用
    window.dispatchEvent(new Event("resize"));
    await flush(20);
    expect(viewer.$dom.$el).toBeUndefined();
  });

  it("destroy 后轮播不再推进索引", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png", "img-2.png"],
      container,
      previewMode: "img",
      interval: 1000,
    });
    await flush();
    viewer.open(1);
    await flush(20);

    vi.useFakeTimers();
    const playButton = viewer.$dom.$viewerToolbarElement!.querySelector(
      ".ew-viewer-play"
    ) as HTMLElement;
    playButton.click();
    vi.advanceTimersByTime(1100);
    expect(viewer.currentImageIndex).toBe(1);

    viewer.destroy();
    vi.advanceTimersByTime(10000);
    expect(viewer.currentImageIndex).toBe(1);
  });

  it("单图时轨道停在首位，图片不会被移出可视区", async () => {
    const viewer = create({ img: ["img-0.png"], container, previewMode: "img" });
    await flush();
    const track = viewer.$dom.$viewerTrackElement!;
    expect(track.style.transform).toBe("translate3d(0, 0, 0)");
    expect(track.querySelectorAll(".ew-viewer-img-box").length).toBe(1);
  });

  it("多图时首尾各有一个克隆位，轨道停在第一个真实位", async () => {
    const viewer = create({
      img: ["img-0.png", "img-1.png"],
      container,
      previewMode: "img",
    });
    await flush();
    const track = viewer.$dom.$viewerTrackElement!;
    expect(track.querySelectorAll(".ew-viewer-img-box").length).toBe(4);
    expect(track.querySelectorAll('[data-clone="true"]').length).toBe(2);
    expect(track.style.transform).toBe("translate3d(-100%, 0, 0)");
  });

  it("zIndex 写入 CSS 变量", async () => {
    const viewer = create({
      img: ["img-0.png"],
      container,
      previewMode: "img",
      zIndex: 3000,
    });
    await flush();
    expect(
      viewer.$dom.$el!.style.getPropertyValue("--ew-viewer-z-index")
    ).toBe("3000");
  });
});
