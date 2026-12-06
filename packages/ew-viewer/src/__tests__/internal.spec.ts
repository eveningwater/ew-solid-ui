import { afterEach, describe, expect, it } from "vitest";
import { createElement, handleTemplate } from "../internal/template";

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("internal/template", () => {
  it("带缩进换行的模板返回首个元素节点", () => {
    const el = createElement(`
      <div class="target">
        <span>inner</span>
      </div>
    `);
    expect(el).not.toBeNull();
    expect(el!.nodeType).toBe(1);
    expect(el!.className).toBe("target");
    expect(el!.querySelector("span")?.textContent).toBe("inner");
  });

  it("条件模板只在条件为真时返回内容", () => {
    expect(handleTemplate(true, "<i></i>")).toBe("<i></i>");
    expect(handleTemplate(false, "<i></i>")).toBe("");
    expect(handleTemplate(undefined, "<i></i>")).toBe("");
  });
});
