# ew-auto-image

[English](./README.md) | 简体中文

长图自动裁剪 + hover 跟随光标平移的图片展示插件。有一个 peer 依赖 `@ew-color-picker/utils@^2.0.23`。

更新记录见 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)。

## 安装

```bash
npm i ew-auto-image
```

## 快速开始

### ESM

```ts
import "ew-auto-image/style.css";
import EWAutoImage from "ew-auto-image";

new EWAutoImage(
  "https://example.com/long.png",
  { scale: 16 / 9, alt: "长图" },
  document.querySelector(".host")!
);
```

同一容器可以创建多个实例，各自渲染自己的 `.ew-auto-image-item`，互不覆盖。

### CDN

```html
<link rel="stylesheet" href="https://unpkg.com/ew-auto-image/dist/style.css" />
<script src="https://unpkg.com/ew-auto-image/dist/index.iife.js"></script>
<script>
  new EWAutoImage("/long.png", {}, document.body);
</script>
```

ESM / CJS 产物把 `@ew-color-picker/utils` 保持为外部依赖（与 `ew-color-picker` 共用）；IIFE 产物内联它，并暴露 `EWAutoImage` 全局变量。

### 样式

包内不做运行时样式注入，需要由使用方自行引入一份 CSS：

```ts
import "ew-auto-image/style.css";
```

CDN 场景用上面的 `<link>` 引入 `dist/style.css`。样式只在文档中引入一次即可，多实例共享，`destroy()` 不会移除它。

## 选项

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `scale` | `number` | `16 / 9` | 宽高比（不是缩放倍数），决定裁剪高度 |
| `alt` | `string` | `'图片加载中'` | 图片 `alt` |

## 方法

| 方法 | 说明 |
| --- | --- |
| `update(url, options?)` | 更新图片地址与配置，同时同步内部 `url` |
| `destroy()` | 解绑事件、清除定时器并移除节点 |

## 与旧版插件的差异

- **改变** hover 交互：长图在固定框内二维平移（光标 x/y 映射到 `object-position` 的 x/y），不再由 `direction` 控制单一轴向，该选项已移除。
- **移除**变暗遮罩，只保留底部进度条。
- **移除**运行时样式注入与 `injectStyle`、`styleNonce` 选项，样式改为静态引入 `ew-auto-image/style.css`；原先注入的 `ew-auto-image-style` 节点不再产生。
- `update()` 会同步内部 `url`，后续 `render()` 不再使用旧地址。
- 同容器多张长图全部渲染，不再因为“容器里已有 `.ew-auto-image-item`”而跳过。
- hover 层 `display` 从 `initial` 改为 `block`，避免 `div` 被解析为 `inline`。
- `destroy()` 现在会一并解绑事件、清理 `mouseleave` 的延时定时器。

## 常见问题

**hover 时图片不跟随光标？**
确认已引入 `ew-auto-image/style.css`；缺少样式时叠加层会一直显示且无法平移。

**SSR / Node 环境？**
构造时会检测浏览器环境，非浏览器环境 `warn` 后直接返回，不会访问 DOM API。
