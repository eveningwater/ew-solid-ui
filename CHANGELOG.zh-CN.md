# 更新日志

本项目的所有重要变更都记录在这里，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)，
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.0.5] - 2026-12-01

### 新增

- 新增 43 个内置图标，图标总数达到 123（120 个 24×24 描边图标 + 3 个品牌图标）：
  - 数据报表：`dashboard`、`chart-pie`、`trending-up`、`trending-down`、`activity`、`table`
  - 组织账号：`users`、`user-plus`、`building`、`briefcase`、`log-in`、`log-out`、`key`
  - 交易电商：`credit-card`、`wallet`、`money`、`shopping-cart`、`package`、`truck`、`receipt`、`gift`
  - 设备网络：`phone`、`mobile`、`printer`、`wifi`、`server`
  - 文件编辑：`save`、`share`、`undo`、`redo`、`history`、`archive`、`inbox`、`clipboard`、`qr-code`
  - 媒体与其它：`play`、`pause`、`volume-x`、`help`、`dots-vertical`
  - 品牌图标（实心）：`github`、`gitee`、`gitcode`
- 文档站图标墙为 0.0.5 新增图标加 `0.0.5` 版本角标
- 新增 `Markdown` 渲染组件：`marked` 只做词法解析、节点交给 Solid 渲染，`components` 可替换任意节点渲染
  （图片换成 `EWImage` 接入大图预览、代码块换成 `CodeBlock` 做高亮）
- 新增更新日志：`CHANGELOG.md`、`CHANGELOG.zh-CN.md` 与文档站「更新日志」页

### 变更

- `Collapse`、`Menu`、`Dropdown`、`Tabs`、`Tree`、`Carousel` 的整行条目与图标按钮统一复用 `Button`，
  不再手写原生 `<button>`；原有 hover / focus-visible / disabled 表现保持不变
- `Button` 新增 `id`、`tabindex`、`aria-controls`、`onKeyDown` 透传，支持标签页的 roving tabindex 与方向键导航

### 修复

- 升级 `ew-auto-image`、`ew-viewer` 到 `0.0.2`：`AutoImage` 悬停时不再有暗色遮罩挡住原图，改为在裁剪框内
  平移查看，底部进度条保留；组件随上游去掉临时的 `direction` / `zoom` 参数

### 依赖升级

- `ew-auto-image`、`ew-viewer` 升级到 `0.0.2`
- `ew-color-picker` 与 `@ew-color-picker/*` 全量升级到 `2.0.23`

### 文档

- 组件数量统一为唯一口径：84 个核心组件（= `src/components` 目录数 = 中英文 README 组件表行数）；
  组件总览页单独标注 97 个组件页面，因为它还包含 pro / bits / charts 扩展包与日期区间等变体页面
- 中英文 README 重构：新增目录、扩展包表、环境要求，图标章节按用途分组并标注新增版本
- 中文 README 补齐 ProComponents / JSON Schema Form / 图标章节，修正过期信息
- 补齐 MIT `LICENSE`

## [0.0.4] - 2026-11-30

### 新增

- `SliderCaptcha` 滑块验证码组件
- `SharePoster` 分享海报组件

### 文档

- 组件总览页按分类重新整理（数量口径已在 0.0.5 统一为 84 个核心组件）
- 文档站新增 admin 在线演示入口

## [0.0.3] - 2026-11-30

### 新增

- 新增 `ew-solid-ui-admin` 一站式后台方案包：`AdminLayout`、登录态 `createAuth`、CRUD / 表单 / 详情 / 异常页、路由适配
- 文档站 Playground 内嵌在线编辑器（`ew-iframe-editor`），切换示例时注入对应的 Solid TypeScript 代码

### 文档

- 线上示例页发布地址更新
- 文档站新增后台方案与 CLI 指南入口

## [0.0.2] - 2026-11-30

### 变更

- `@ew-color-picker/*` 依赖统一到 `2.0.18`
- 在线编辑器资源改为从 npm 加载，默认 CDN 指向 GitHub Pages

## [0.0.1] - 2026-11-30

### 新增

- 首个版本：完整 Solid.js 组件库，包含组件、5 套主题、中英文案、headless hooks 与纯函数工具

[0.0.5]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/eveningwater/ew-solid-ui/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/eveningwater/ew-solid-ui/releases
