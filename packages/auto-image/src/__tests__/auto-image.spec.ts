import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EWAutoImage from "../auto-image";

let container: HTMLDivElement;
const instances: EWAutoImage[] = [];

function create(...args: ConstructorParameters<typeof EWAutoImage>) {
  const instance = new EWAutoImage(...args);
  instances.push(instance);
  return instance;
}

/** jsdom 会把 calc(100% / 2) 归一化成 calc(50%)，两种形态都接受 */
function expectPadding(el: HTMLElement, scale: number) {
  const value = el.style.paddingBottom.replace(/\s+/g, "");
  expect([`calc(100%/${scale})`, `calc(${100 / scale}%)`]).toContain(value);
}

beforeEach(() => {
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(() => {
  instances.forEach((instance) => instance.destroy());
  instances.length = 0;
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  vi.restoreAllMocks();
});

describe("EWAutoImage", () => {
  it("按 scale 渲染裁剪结构", () => {
    create("https://example.com/long.png", { scale: 2 }, container);
    const item = container.querySelector(
      ".ew-auto-image-item"
    ) as HTMLElement;
    expect(item).not.toBeNull();
    const full = item.querySelector(
      ".ew-auto-image-item-full"
    ) as HTMLElement;
    expect(full.style.paddingBottom).not.toBe("");
    expectPadding(full, 2);
    const imgs = item.querySelectorAll(".ew-auto-image-item-full-img");
    expect(imgs.length).toBe(2);
    imgs.forEach((img) => {
      expect(img.getAttribute("src")).toBe("https://example.com/long.png");
    });
  });

  it("同容器多张长图各自渲染、互不覆盖", () => {
    create("https://example.com/a.png", {}, container);
    create("https://example.com/b.png", {}, container);
    const items = container.querySelectorAll(".ew-auto-image-item");
    expect(items.length).toBe(2);
    expect(
      items[0].querySelector(".ew-auto-image-item-full-img")?.getAttribute("src")
    ).toBe("https://example.com/a.png");
    expect(
      items[1].querySelector(".ew-auto-image-item-full-img")?.getAttribute("src")
    ).toBe("https://example.com/b.png");
  });

  it("update 同步内部 url、src 与宽高比", () => {
    const instance = create("https://example.com/a.png", {}, container);
    instance.update("https://example.com/b.png", { scale: 4, alt: "新图片" });
    expect(instance.url).toBe("https://example.com/b.png");
    const item = container.querySelector(".ew-auto-image-item") as HTMLElement;
    expectPadding(
      item.querySelector(".ew-auto-image-item-full") as HTMLElement,
      4
    );
    const imgs = [...item.querySelectorAll(".ew-auto-image-item-full-img")];
    imgs.forEach((img) => {
      expect(img.getAttribute("src")).toBe("https://example.com/b.png");
      expect(img.getAttribute("alt")).toBe("新图片");
    });
  });

  it("mousemove 依据容器矩形二维计算 objectPosition 与进度条", () => {
    const rect = {
      width: 200,
      height: 100,
      left: 0,
      top: 0,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      rect
    );

    create("https://example.com/a.png", {}, container);
    const preview = container.querySelector(
      ".ew-auto-image-item-preview"
    ) as HTMLElement;
    preview.dispatchEvent(
      new MouseEvent("mousemove", { clientX: 100, clientY: 20, bubbles: true })
    );
    const fullImg = container.querySelector(
      ".ew-auto-image-item-show > .ew-auto-image-item-full-img"
    ) as HTMLElement;
    const progress = container.querySelector(
      ".ew-auto-image-item-full-long-progress"
    ) as HTMLElement;
    expect(fullImg.style.objectPosition).toBe("50% 20%");
    expect(fullImg.style.display).toBe("block");
    expect(progress.style.width).toBe("20%");
  });

  it("destroy 移除节点", () => {
    const first = create("https://example.com/a.png", {}, container);
    create("https://example.com/b.png", {}, container);
    expect(container.querySelectorAll(".ew-auto-image-item").length).toBe(2);

    first.destroy();
    expect(container.querySelectorAll(".ew-auto-image-item").length).toBe(1);
  });
});
