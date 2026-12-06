import { defineConfig, Plugin } from "vite";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { mkdirSync, existsSync, writeFileSync, readFileSync } from "fs";
import { transform } from "esbuild";
import dts from "vite-plugin-dts";

// ESM 环境下无 __dirname，用 import.meta.url 推导包根目录
const rootDir = fileURLToPath(new URL(".", import.meta.url));

/**
 * 复制并压缩 style.css 到 dist/
 * JS 不 import CSS（调用方手动引入），所以用 esbuild 手动压缩后输出。
 * esbuild 是 vite 的内置依赖，CSS 压缩零额外成本。
 */
const copyMinifiedCss = (): Plugin => ({
  name: "copy-minified-css",
  async closeBundle() {
    const src = resolve(rootDir, "src/style.css");
    const distDir = resolve(rootDir, "dist");
    if (!existsSync(distDir)) mkdirSync(distDir, { recursive: true });
    const raw = readFileSync(src, "utf-8");

    const { code } = await transform(raw, {
      loader: "css",
      minify: true,
    });

    const outPath = resolve(distDir, "style.css");
    writeFileSync(outPath, code, "utf-8");
    const beforeKB = (Buffer.byteLength(raw) / 1024).toFixed(1);
    const afterKB = (Buffer.byteLength(code) / 1024).toFixed(1);
    const saved = ((1 - Number(afterKB) / Number(beforeKB)) * 100).toFixed(0);
    console.log(
      `  ✅  style.css minified → dist/style.css   ${beforeKB}KB → ${afterKB}KB (saved ${saved}%)`
    );
  },
});

export default defineConfig({
  plugins: [dts({ bundleTypes: true, outDir: "dist" }), copyMinifiedCss()],
  build: {
    lib: {
      entry: resolve(rootDir, "src/index.ts"),
      name: "EwVideoPlayer",
      // ES 产物用 .mjs，Node 原生 ESM 才能正确识别（否则 package 无 "type":"module" 时会按 CJS 解析报错）
      fileName: (format) => (format === "es" ? "index.es.mjs" : "index.umd.js"),
    },
    sourcemap: false,
    minify: "esbuild",
    target: "es2020",
  },
});
