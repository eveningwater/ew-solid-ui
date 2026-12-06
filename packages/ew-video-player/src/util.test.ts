import { describe, expect, it, vi } from "vitest";
import { bindSlider, ewVideoPlayerGetEle, formatTime, isFullscreen, pageXOf } from "./util";

describe("formatTime", () => {
  it("秒数格式化为 mm:ss", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(65)).toBe("01:05");
    expect(formatTime(600)).toBe("10:00");
    expect(formatTime(59.9)).toBe("00:59");
  });

  it("非法值归零", () => {
    expect(formatTime(NaN)).toBe("00:00");
    expect(formatTime(-5)).toBe("00:00");
    expect(formatTime(Infinity)).toBe("00:00");
  });
});

describe("ewVideoPlayerGetEle", () => {
  it("命中返回元素，未命中返回 null", () => {
    const root = document.createElement("div");
    root.innerHTML = '<span class="a">x</span>';
    expect(ewVideoPlayerGetEle(root, ".a")?.textContent).toBe("x");
    expect(ewVideoPlayerGetEle(root, ".b")).toBeNull();
  });
});

describe("pageXOf", () => {
  it("鼠标事件取 pageX", () => {
    const e = new MouseEvent("mousemove");
    Object.defineProperty(e, "pageX", { value: 30 });
    expect(pageXOf(e)).toBe(30);
  });

  it("触摸事件取第一个触点 pageX", () => {
    const e = new Event("touchmove") as TouchEvent;
    Object.defineProperty(e, "touches", { value: [{ pageX: 88 }] });
    expect(pageXOf(e)).toBe(88);
  });
});

describe("isFullscreen", () => {
  it("无全屏元素时返回 false", () => {
    expect(isFullscreen()).toBe(false);
  });
});

describe("bindSlider", () => {
  // happy-dom 无真实布局，clientWidth 恒为 0，手工 mock；事件 pageX 也需显式赋值
  const makeBar = () => {
    const bar = document.createElement("div");
    const slider = document.createElement("i");
    const fill = document.createElement("b");
    Object.defineProperty(bar, "clientWidth", { value: 100 });
    bar.append(slider, fill);
    document.body.appendChild(bar);
    return { bar, slider, fill };
  };
  const mouseEvent = (type: string, pageX: number) => {
    const e = new MouseEvent(type, { bubbles: true });
    Object.defineProperty(e, "pageX", { value: pageX });
    return e;
  };

  it("点击轨道触发 onChange（preview=true）", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 8, onChange);
    bar.dispatchEvent(mouseEvent("click", 50));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1]).toBe(true);
    // 点击 50% 处：ratio ≈ 0.5
    expect(onChange.mock.calls[0][0]).toBeCloseTo(0.5, 1);
  });

  it("拖动 slider 后 mouseup 结束拖拽", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 8, onChange);
    slider.dispatchEvent(mouseEvent("mousedown", 10));
    document.dispatchEvent(mouseEvent("mousemove", 40));
    expect(onChange).toHaveBeenCalled();
    onChange.mockClear();
    document.dispatchEvent(mouseEvent("mouseup", 0));
    document.dispatchEvent(mouseEvent("mousemove", 60));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("拖拽结束后吞掉紧随的合成 click，避免滑块回跳", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 8, onChange);
    slider.dispatchEvent(mouseEvent("mousedown", 10));
    document.dispatchEvent(mouseEvent("mousemove", 40));
    document.dispatchEvent(mouseEvent("mouseup", 40));
    onChange.mockClear();
    bar.dispatchEvent(mouseEvent("click", 90));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("直接点击滑块不触发跳转", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 8, onChange);
    slider.dispatchEvent(mouseEvent("click", 10));
    expect(onChange).not.toHaveBeenCalled();
  });
});
