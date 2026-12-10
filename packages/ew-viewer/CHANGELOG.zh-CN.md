# 更新日志

[English](./CHANGELOG.md) | 简体中文

`ew-viewer` 的重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.0.4] - 2026-12-10

### 新增

- 新增 `mode: 'minimal'` 极简预览：只保留遮罩与图片，不渲染工具条、缩略图、标题、关闭按钮与缩放比例提示；遮罩带背景模糊，图片在整屏内居中，点击遮罩（或图片周围空白）即可关闭。该模式会忽略 `showToolBar`、`showCloseBtn` 与 `zoomOnWheeling`。

### 变更

- 模板工具（`createElement`、`escapeAttribute`、`toCssUrl`、`handleTemplate`）改为直接使用 `@ew-color-picker/utils`，不再自带转义与节点创建实现。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.30`。

## [0.0.4-beta.2] - 2026-12-09

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.30`。

## [0.0.4-beta.1] - 2026-12-08

### 新增

- 新增 `mode: 'minimal'` 极简预览：只保留遮罩与图片，不渲染工具条、缩略图、标题、关闭按钮与缩放比例提示；遮罩带背景模糊，图片在整屏内居中，点击遮罩（或图片周围空白）即可关闭。该模式会忽略 `showToolBar`、`showCloseBtn` 与 `zoomOnWheeling`。

### 变更

- 模板工具（`createElement`、`escapeAttribute`、`toCssUrl`、`handleTemplate`）改为直接使用 `@ew-color-picker/utils`，不再自带转义与节点创建实现。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.29`。

## [0.0.3] - 2026-12-07

### 修复

- 点击图片周围的空白可以关闭查看器：铺满内容区的图片框不再参与命中，图片本身仍可点击且不会触发关闭。
- 图片地址在进入模板前统一转义，`bg` 模式改由 CSSOM 设置 `background-image`，标题改用 `textContent` 渲染，构造过的图片地址或文件名无法注入属性或节点。

## [0.0.2] - 2026-12-01

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.23`。

## [0.0.1] - 2026-11-29

首次公开发布，从旧的 `ewViewer` 插件拆分而来。

### 新增

- 选项：`img`、`container`、`previewMode`、`isClickOutside`、`showCloseBtn`、`closeTime`、`zoomOnWheeling`、`autoSize`、`minImageRatio` / `maxImageRatio`、`imageRatio`、`showToolBar`、`currentImageIndex`、`autoOpen`、`loop`、`interval`、`minRotate` / `maxRotate`、`zIndex` 以及 12 个图标选项。
- 方法：`viewImage()`、`open()`、`close()`、`update()`、`destroy()`。
- 无缝滑动轮播：图片放在 flex 轨道上，首尾各有一个克隆位，越界后轨道无声归位。
- ESM / CJS / IIFE 三种产物 + `d.ts`，样式单独输出为 `style.css`。

### 变更

- 样式不再运行时注入，需要自行引入 `ew-viewer/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce` 选项与注入的 `<style>` 标签。
- `destroy()` 变为完整销毁：解绑 `window` 监听并清空全部定时器。
- 图片测量改为一次性加载并按**下标**对齐，不再依赖加载顺序。
- 同容器多实例各自持有根节点，事件判定改用 `data-ew-role`。
- 翻转简化为 toggle。
- 切图改为沿轨道滑动，不再是淡入淡出。

### 修复

- `update()` 不再让图片数组无限增长。
- 乱序加载时旋转、翻转、尺寸状态不再错位。
- 没有渲染出图片节点时调用全屏不再抛错。
- `destroy()` 会清理轮播定时器，`close()` 不再与轮播定时器互相覆盖。
