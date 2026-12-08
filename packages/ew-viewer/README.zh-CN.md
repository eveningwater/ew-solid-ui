# ew-viewer

[English](./README.md) | 简体中文

轻量图片预览插件：缩放、旋转、翻转、全屏、缩略图与自动轮播。无第三方 UI 依赖；有一个 peer 依赖 `@ew-color-picker/utils@^2.0.29`。

更新记录见 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)。

## 安装

```bash
npm i ew-viewer
# 或
pnpm add ew-viewer
```

## 快速开始

### ESM

```ts
import "ew-viewer/style.css";
import EWViewer from "ew-viewer";

const viewer = new EWViewer({
  img: ["https://example.com/a.png", "https://example.com/b.png"],
  previewMode: "img",
});

// 打开第 0 张
viewer.viewImage();
// 打开第 1 张
viewer.viewImage(1);
// 销毁（解绑监听、清定时器、移除节点）
viewer.destroy();
```

也可以直接传地址、`img` 元素或数组：

```ts
new EWViewer("https://example.com/a.png").viewImage();
new EWViewer(document.querySelector("img")!).viewImage();
new EWViewer([img1, img2]).viewImage();
```

### CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-viewer/dist/style.css" />
<script src="https://unpkg.com/ew-viewer/dist/index.iife.js"></script>
<script>
  new EWViewer({ img: ["/a.png", "/b.png"] }).viewImage();
</script>
```

ESM / CJS 产物把 `@ew-color-picker/utils` 保持为外部依赖（只装一份，与 `ew-color-picker` 共用）；IIFE 产物内联它，并暴露 `EWViewer` 全局变量。

### 极简模式

`mode: 'minimal'` 只保留遮罩与图片：不渲染工具条、缩略图、标题、关闭按钮与缩放比例提示。遮罩对页面做背景模糊，图片在整屏内居中，点击遮罩（或图片周围的空白）即可关闭。

```ts
new EWViewer({
  img: "/poster.png",
  previewMode: "img",
  mode: "minimal",
}).viewImage();
```

极简模式会忽略 `showToolBar`、`showCloseBtn` 与 `zoomOnWheeling`；如果不想点遮罩关闭，传 `isClickOutside: false`。

### 样式

包内不做运行时样式注入，需要由使用方自行引入一份 CSS：

```ts
import "ew-viewer/style.css";
```

CDN 场景用上面的 `<link>` 引入 `dist/style.css`。样式只在文档中引入一次即可，多实例共享，`destroy()` 不会移除它。

## 选项

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `img` | `string \| HTMLImageElement \| (string \| HTMLImageElement)[]` | - | 图片地址或元素 |
| `container` | `HTMLElement \| string` | `document.body` | 预览层挂载容器 |
| `previewMode` | `'bg' \| 'img'` | `'bg'` | 背景图渲染或 `<img>` 渲染 |
| `mode` | `'default' \| 'minimal'` | `'default'` | `minimal` 只保留遮罩与图片，遮罩带背景模糊，点击遮罩即可关闭 |
| `isClickOutside` | `boolean` | `true` | 点击遮罩是否关闭 |
| `showCloseBtn` | `boolean` | `true` | 是否显示关闭按钮 |
| `closeTime` | `number` | `200` | 打开/关闭动画延时（ms） |
| `zoomOnWheeling` | `boolean` | `true` | 是否允许滚轮缩放 |
| `autoSize` | `boolean` | `true` | 窗口 resize 时是否重算尺寸 |
| `minImageRatio` / `maxImageRatio` | `number` | `0.1` / `1` | 缩放比例区间 |
| `imageRatio` | `number` | `0.9` | 初始缩放比例 |
| `showToolBar` | `boolean` | `true` | 是否显示工具栏 |
| `currentImageIndex` | `number` | `0` | 初始图片下标 |
| `autoOpen` | `boolean` | `false` | 渲染完是否自动打开 |
| `loop` | `boolean` | `true` | 首尾是否循环；切换为轨道滑动过渡，首尾无缝衔接 |
| `interval` | `number` | `5000` | 自动轮播间隔（ms） |
| `minRotate` / `maxRotate` | `number` | `-Infinity` / `Infinity` | 旋转角度边界 |
| `zoomInIcon` 等 12 个图标项 | `string` | 内置 SVG | 自定义图标 HTML |
| `zIndex` | `number` | `2000` | 预览层层级，也可用 CSS 变量 `--ew-viewer-z-index` 覆盖 |

## 方法

| 方法 | 说明 |
| --- | --- |
| `viewImage(index?)` | 打开指定下标的图片 |
| `open(time?)` | 显示预览层 |
| `close(time?)` | 关闭预览层并重置旋转/翻转 |
| `update()` | 用构造时的参数重建预览层 |
| `destroy()` | 完整销毁，可重复调用 |

## 与旧版插件的差异

- **新增** `zIndex` 选项。
- 移除运行时样式注入与 `injectStyle` / `styleNonce` 选项，样式改为静态引入 `ew-viewer/style.css`。
- `destroy()` 语义从“仅移除节点”变为“完整销毁”：解绑 `window` 监听、清理全部定时器。
- 图片测量改为一次性加载并按**下标**对齐，修复乱序加载导致宽高/旋转错位、以及数组随 `update()` 无限增长的问题。
- 同容器多实例不再互相覆盖，事件判定改用 `data-ew-role` 而非 className 字符串匹配。
- 翻转简化为 toggle，行为与原来一致。
- 切图从淡入淡出改为轨道滑动：首尾各放一个克隆位，越过边界后无声归位，实现无缝循环轮播。
- 类名保持不变；样式改由静态 `style.css` 提供，不再有注入的 style 标签。

## 常见问题

**SSR / Node 环境导入报错？**
包内所有 DOM 访问都在构造与实例方法中，未触碰 `window`；但 `new EWViewer()` 需要浏览器环境，非浏览器环境会 `warn` 并直接返回。

**CSP 禁止内联样式？**
包内不再插入 `<style>` 标签，直接 `import "ew-viewer/style.css"` 或外链 `dist/style.css` 即可，天然满足 CSP。

**同一容器多个实例？**
每个实例持有自己的根节点，互不替换；`destroy()` 只移除自己的节点。

**需要自己安装 `@ew-color-picker/utils` 吗？**
需要，它是 peer 依赖（>= `2.0.23`，提供 `createConsoleLogger` 与 `on(el, type, fn, { signal })` 解绑）。npm 7+ / pnpm 8+ 会自动安装 peer 依赖；已经用了 `ew-color-picker` 的项目共用同一份。
