---
title: 快速开始
description: 安装 ew-solid-press 并构建第一个静态文档站
---

## 环境要求

- Node.js `^20.19.0` 或 `>=22.12.0`（与 Vite 7/8 对齐；更低版本缺少 `node:util` 的 `styleText`）
- `solid-js@^1.9`
- Vite 6、7 或 8（peer 依赖）

## 安装

```bash
pnpm add -D ew-solid-press solid-js vite
```

## 创建站点

```bash
pnpm dlx ew-solid-press init my-docs --theme ew-solid-ui
cd my-docs
pnpm install
pnpm dev
```

`init` 会生成一个最小站点：

```text
my-docs/
├─ content/en/index.md
├─ content/en/guide/getting-started.md
├─ ew-solid-press.config.ts
└─ package.json
```

::: tip
配置文件必须叫 `ew-solid-press.config.ts`（也支持 `.mts`、`.js`、`.mjs`、`.cts`、`.cjs`）。
用 `--config` 可以指定其他文件名。
:::

## 命令

```bash
ew-solid-press dev      # 启动开发服务器，支持 HMR
ew-solid-press build    # 预渲染所有路由
ew-solid-press preview  # 预览构建产物
```

所有命令都支持 `--root <dir>`、`--config <file>`、`--port <port>`。

## 手动接入

如果不想用脚手架：

1. 创建 `ew-solid-press.config.ts`，至少写 `title`。
2. 添加 `content/en/index.md`（默认语言目录是 `en`）。
3. 添加脚本：`"dev": "ew-solid-press dev"`、`"build": "ew-solid-press build"`、
   `"preview": "ew-solid-press preview"`。

## 构建产物

`build` 默认输出到 `dist/`：

```text
dist/
├─ index.html
├─ guide/getting-started/index.html
├─ 404.html
├─ search-index.json
└─ sitemap.xml
```

每条路由都是真实 HTML 文件，带预渲染内容和 hydration 脚本，深层链接刷新不会 404。
配置 `siteUrl` 后会生成 canonical 与 `sitemap.xml`。