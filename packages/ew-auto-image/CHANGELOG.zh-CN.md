# 更新日志

[English](./CHANGELOG.md) | 简体中文

`ew-auto-image` 的重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.0.3] - 2026-12-10

### 变更

- 模板工具 `createElement` 改为直接使用 `@ew-color-picker/utils`，不再自带节点创建实现。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.30`。

## [0.0.3-beta.2] - 2026-12-09

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.30`。

## [0.0.3-beta.1] - 2026-12-08

### 变更

- 模板工具 `createElement` 改为直接使用 `@ew-color-picker/utils`，不再自带节点创建实现。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.29`。

## [0.0.2] - 2026-12-01

### 变更

- hover 改为在固定框内二维平移长图：光标 x/y 映射到 `object-position` 的 x/y，图片保持原比例不缩放。

### 移除

- `direction` 选项，平移固定为二维。
- hover 时的变暗遮罩，只保留底部进度条。

### 依赖

- `@ew-color-picker/utils` peer 依赖升级到 `^2.0.23`。

## [0.0.1] - 2026-11-29

首次公开发布，从旧的 `ewAutoImage` 插件拆分而来。

### 新增

- 构造函数签名 `new EWAutoImage(url, options?, container?)`。
- 选项：`scale`（决定裁剪高度的宽高比）、`alt`、`direction`（`'vertical' | 'horizontal'`）。
- 方法：`update(url, options?)`、`destroy()`。
- ESM / CJS / IIFE 三种产物 + `d.ts`，样式单独输出为 `style.css`。

### 变更

- 样式不再运行时注入，需要自行引入 `ew-auto-image/style.css`（或外链 `dist/style.css`），移除 `injectStyle` / `styleNonce` 选项与注入的 `<style>` 标签。
- `update()` 会同步内部 `url`，后续渲染不再使用旧地址。
- 同容器内所有长图都会渲染，不再因为已存在 `.ew-auto-image-item` 而跳过。
- hover 层 `display` 从 `initial` 改为 `block`。
- `destroy()` 会一并解绑事件并清理 `mouseleave` 的延时定时器。

### 修复

- 同容器多实例不再互相覆盖节点。
- 鼠标移出后 hover 放大层能可靠隐藏。
