import { afterEach, describe, expect, it, vi } from "vitest";
import { createAudioPlayer } from "./Player";
import type { AudioPlayerInstance } from "./Player";

const LRC = `[ti:测试歌曲]
[ar:tester]
[00:01.00]第一句
[00:05.00][00:08.00]重复句
[00:10.00]第三句
[00:15.00]第四句`;

const TRACKS = [
  { name: "歌曲一", src: "https://x.test/1.mp3", lrc: LRC },
  { name: "歌曲二", src: "https://x.test/2.mp3" },
  { name: "歌曲三", src: "https://x.test/3.mp3" },
];

const makeContainer = () => {
  const box = document.createElement("div");
  document.body.appendChild(box);
  return box;
};

const q = (p: AudioPlayerInstance, sel: string) => p.el.querySelector(sel) as HTMLElement;

// happy-dom 无真实解码，duration 恒 NaN，按需 mock
const mockDuration = (p: AudioPlayerInstance, d = 300) =>
  Object.defineProperty(p.audio, "duration", { get: () => d, configurable: true });

// happy-dom 无真实布局，歌词滚动方法按需 stub
const stubLyricScroll = (p: AudioPlayerInstance) => {
  const lyricsEl = q(p, ".ew-audio-player-lyrics");
  lyricsEl.scrollTo = vi.fn();
  return lyricsEl;
};

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("createAudioPlayer 基础", () => {
  it("容器不存在返回 null", () => {
    expect(createAudioPlayer("#not-exists", { tracks: TRACKS })).toBeNull();
  });

  it("无有效曲目返回 null", () => {
    expect(createAudioPlayer(makeContainer(), { tracks: [] })).toBeNull();
    expect(createAudioPlayer(makeContainer(), { tracks: [{ name: "x", src: "" }] })).toBeNull();
  });

  it("正常创建：标题、audio src、歌词渲染", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲一");
    expect(p.audio.getAttribute("src")).toBe("https://x.test/1.mp3");
    expect(p.el.classList.contains("has-lyrics")).toBe(true);
    // 5 行有效歌词（[ti:][ar:] 元信息被忽略，多时间标签行拆分为 2 行）
    expect(p.el.querySelectorAll(".ew-audio-player-lyric-line")).toHaveLength(5);
  });

  it("单曲时隐藏切歌/模式/列表按钮", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: [TRACKS[0]] })!;
    expect(q(p, ".ew-audio-player-prev").style.display).toBe("none");
    expect(q(p, ".ew-audio-player-next").style.display).toBe("none");
    expect(q(p, ".ew-audio-player-mode").style.display).toBe("none");
    expect(q(p, ".ew-audio-player-list-btn").style.display).toBe("none");
  });

  it("autoplay 自动进入播放态", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS, autoplay: true })!;
    expect(p.audio.paused).toBe(false);
    expect(p.el.classList.contains("is-playing")).toBe(true);
  });
});

describe("播放控制", () => {
  it("toggle 切换播放/暂停与按钮图标", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    const btn = q(p, ".ew-audio-player-toggle");
    expect(p.audio.paused).toBe(true);
    btn.click();
    expect(p.audio.paused).toBe(false);
    expect(p.el.classList.contains("is-playing")).toBe(true);
    expect(btn.innerHTML).toContain("rect"); // pause 图标
    btn.click();
    expect(p.audio.paused).toBe(true);
    expect(p.el.classList.contains("is-playing")).toBe(false);
    expect(btn.innerHTML).not.toContain("rect"); // play 图标
  });

  it("next/prev 切歌并环绕", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    q(p, ".ew-audio-player-next").click();
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲二");
    expect(p.audio.getAttribute("src")).toBe("https://x.test/2.mp3");
    expect(p.el.classList.contains("has-lyrics")).toBe(false);
    q(p, ".ew-audio-player-prev").click();
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲一");
    // 环绕：第 1 首 prev → 最后 1 首
    q(p, ".ew-audio-player-prev").click();
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲三");
  });

  it("select 切换指定曲目，同曲目仅播放", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    p.select(2);
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲三");
    expect(p.audio.paused).toBe(false);
    p.pause();
    p.select(2);
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲三");
    expect(p.audio.paused).toBe(false);
  });

  it("模式按钮循环切换并更新 title", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    const modeBtn = q(p, ".ew-audio-player-mode");
    expect(modeBtn.title).toBe("列表循环");
    modeBtn.click();
    expect(modeBtn.title).toBe("单曲循环");
    modeBtn.click();
    expect(modeBtn.title).toBe("随机播放");
    modeBtn.click();
    expect(modeBtn.title).toBe("列表循环");
  });

  it("ended：列表循环自动下一曲", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    p.audio.dispatchEvent(new Event("ended"));
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲二");
    expect(p.audio.paused).toBe(false);
  });

  it("ended：单曲循环回到起点重播", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS, mode: "once" })!;
    p.audio.currentTime = 100;
    p.audio.dispatchEvent(new Event("ended"));
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲一");
    expect(p.audio.currentTime).toBe(0);
    expect(p.audio.paused).toBe(false);
  });

  it("随机模式 next 按随机数选曲", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99); // floor(0.99 * 3) = 2
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS, mode: "random" })!;
    p.next();
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲三");
  });
});

describe("进度与歌词", () => {
  it("timeupdate 更新进度条与时间文本", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    mockDuration(p, 300);
    stubLyricScroll(p);
    p.audio.currentTime = 30;
    p.audio.dispatchEvent(new Event("timeupdate"));
    expect(q(p, ".ew-audio-player-progress-bar").style.width).toBe("10%");
    expect(q(p, ".ew-audio-player-real-time").textContent).toBe("00:30");
    expect(q(p, ".ew-audio-player-total-time").textContent).toBe("05:00");
  });

  it("歌词随播放进度高亮并滚动居中", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    const lyricsEl = stubLyricScroll(p);
    mockDuration(p, 300);
    // happy-dom 无真实布局，mock 容器与高亮行的几何值
    Object.defineProperty(lyricsEl, "clientHeight", { get: () => 190, configurable: true });
    Object.defineProperty(lyricsEl, "scrollHeight", { get: () => 1000, configurable: true });
    let setTop = 0;
    Object.defineProperty(lyricsEl, "scrollTop", {
      get: () => setTop,
      set: (v) => { setTop = v; },
      configurable: true,
    });
    const lines = p.el.querySelectorAll<HTMLElement>(".ew-audio-player-lyric-line");
    // 高亮行（index 3，[00:10.00]第三句）模拟位于 200px 处
    Object.defineProperty(lines[3], "offsetTop", { get: () => 200, configurable: true });
    Object.defineProperty(lines[3], "clientHeight", { get: () => 34, configurable: true });
    p.audio.currentTime = 10;
    p.audio.dispatchEvent(new Event("timeupdate"));
    expect(lines[3].classList.contains("active")).toBe(true);
    expect(lines[0].classList.contains("active")).toBe(false);
    // target = 200 - 95 + 17 = 122，应被滚到容器中部
    expect(setTop).toBeCloseTo(122, 0);
  });

  it("点击歌词行跳转并从暂停恢复播放", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    stubLyricScroll(p);
    const lines = p.el.querySelectorAll<HTMLElement>(".ew-audio-player-lyric-line");
    lines[4].click(); // [00:15.00]第四句
    expect(p.audio.currentTime).toBe(15);
    expect(p.audio.paused).toBe(false);
  });

  it("点击进度条按比例 seek", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    mockDuration(p, 300);
    stubLyricScroll(p);
    const progress = q(p, ".ew-audio-player-progress");
    progress.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, right: 200, bottom: 6, height: 6, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    progress.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 100 }));
    expect(p.audio.currentTime).toBe(150);
  });
});

describe("播放列表", () => {
  it("列表按钮切换显隐，点击列表项切歌", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    const listEl = q(p, ".ew-audio-player-list");
    expect(listEl.classList.contains("show")).toBe(false);
    q(p, ".ew-audio-player-list-btn").click();
    expect(listEl.classList.contains("show")).toBe(true);
    const items = listEl.querySelectorAll<HTMLElement>(".ew-audio-player-list-item");
    expect(items).toHaveLength(3);
    expect(items[0].classList.contains("active")).toBe(true);
    items[1].click();
    expect(q(p, ".ew-audio-player-title").textContent).toBe("歌曲二");
    expect(p.audio.paused).toBe(false);
  });
});

describe("音量", () => {
  it("初始音量生效", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS, volume: 0.4 })!;
    expect(p.audio.volume).toBeCloseTo(0.4, 5);
  });

  it("点击音量按钮静音/恢复（记忆上次音量）", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS, volume: 0.7 })!;
    const volumeBtn = q(p, ".ew-audio-player-volume-btn");
    volumeBtn.click();
    expect(p.audio.volume).toBe(0);
    expect(volumeBtn.innerHTML).toContain("M22 9l-5 5"); // mute 图标
    volumeBtn.click();
    expect(p.audio.volume).toBeCloseTo(0.7, 5);
  });

  it("点击音量条按比例设置音量", () => {
    const p = createAudioPlayer(makeContainer(), { tracks: TRACKS })!;
    const volumeBox = q(p, ".ew-audio-player-volume-box");
    Object.defineProperty(volumeBox, "clientWidth", { value: 100 });
    const e = new MouseEvent("click", { bubbles: true });
    Object.defineProperty(e, "pageX", { value: 56 }); // x=56-0-6=50 → ratio=0.56
    volumeBox.dispatchEvent(e);
    expect(p.audio.volume).toBeCloseTo(0.56, 2);
  });
});

describe("destroy", () => {
  it("销毁后移除 DOM 并停止播放", () => {
    const box = makeContainer();
    const p = createAudioPlayer(box, { tracks: TRACKS, autoplay: true })!;
    expect(p.audio.paused).toBe(false);
    p.destroy();
    expect(p.audio.paused).toBe(true);
    expect(p.audio.getAttribute("src")).toBeNull();
    expect(box.querySelector(".ew-audio-player")).toBeNull();
  });
});
