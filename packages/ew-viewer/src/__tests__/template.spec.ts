import { describe, expect, it } from "vitest";
import { escapeAttribute, toCssUrl } from "../internal/template";

describe("模板安全工具", () => {
  it("escapeAttribute 转义能闭合属性的字符", () => {
    expect(escapeAttribute('<img src=x onerror="1">')).toBe(
      "&lt;img src=x onerror=&quot;1&quot;&gt;"
    );
    expect(escapeAttribute("a&b'c")).toBe("a&amp;b&#39;c");
  });

  it("toCssUrl 转义引号与反斜杠，无法闭合 url()", () => {
    const source = 'a");background-image:url("x';
    expect(toCssUrl(source)).toBe(`url(${JSON.stringify(source)})`);
  });
});