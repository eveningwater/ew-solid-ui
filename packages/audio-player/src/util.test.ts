import { describe, expect, it, vi } from "vitest";
import { bindSlider, ewAudioPlayerGetEle, formatTime, parseLrc } from "./util";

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

describe("parseLrc", () => {
  it("基础解析，忽略 [ti:][ar:] 元信息行与空行", () => {
    const lines = parseLrc("[ti:标题]\n[ar:歌手]\n\n[00:01.00]第一句\n[00:05.00]第二句");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({ time: 1, text: "第一句" });
    expect(lines[1]).toEqual({ time: 5, text: "第二句" });
  });

  it("一行多个时间标签拆成多行", () => {
    const lines = parseLrc("[00:01.00][00:05.50]重复句");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toEqual({ time: 1, text: "重复句" });
    expect(lines[1]).toEqual({ time: 5.5, text: "重复句" });
  });

  it("毫秒位 1/2/3 位均按毫秒兼容", () => {
    expect(parseLrc("[00:01.5]a")[0].time).toBe(1.5);
    expect(parseLrc("[00:01.05]b")[0].time).toBeCloseTo(1.05, 5);
    expect(parseLrc("[00:01.500]c")[0].time).toBe(1.5);
    expect(parseLrc("[00:01:50]d")[0].time).toBeCloseTo(1.5, 5);
  });

  it("空文本行被忽略", () => {
    expect(parseLrc("[00:01.00]")).toHaveLength(0);
    expect(parseLrc("[00:01.00]   ")).toHaveLength(0);
  });

  it("乱序输入按时间升序返回", () => {
    const lines = parseLrc("[00:10.00]后\n[00:02.00]先");
    expect(lines[0].text).toBe("先");
    expect(lines[1].text).toBe("后");
  });

  it("空输入返回空数组", () => {
    expect(parseLrc("")).toEqual([]);
    expect(parseLrc(undefined as unknown as string)).toEqual([]);
  });
});

describe("ewAudioPlayerGetEle", () => {
  it("命中返回元素，未命中返回 null", () => {
    const root = document.createElement("div");
    root.innerHTML = '<span class="a">x</span>';
    expect(ewAudioPlayerGetEle(root, ".a")?.textContent).toBe("x");
    expect(ewAudioPlayerGetEle(root, ".b")).toBeNull();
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

  it("点击轨道按比例触发 onChange", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 6, onChange);
    // 点击 pageX=56：x = 56 - 0 - 6 = 50，ratio = (50 + 6) / 100 = 0.56
    bar.dispatchEvent(mouseEvent("click", 56));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBeCloseTo(0.56, 2);
    expect(fill.style.width).toBe("56px");
  });

  it("点击超出轨道范围被忽略", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 6, onChange);
    bar.dispatchEvent(mouseEvent("click", 200));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("拖动 slider 后 mouseup 结束拖拽", () => {
    const { bar, slider, fill } = makeBar();
    const onChange = vi.fn();
    bindSlider(slider, bar, fill, 6, onChange);
    slider.dispatchEvent(mouseEvent("mousedown", 10));
    document.dispatchEvent(mouseEvent("mousemove", 40));
    expect(onChange).toHaveBeenCalled();
    onChange.mockClear();
    document.dispatchEvent(mouseEvent("mouseup", 0));
    document.dispatchEvent(mouseEvent("mousemove", 60));
    expect(onChange).not.toHaveBeenCalled();
  });
});
