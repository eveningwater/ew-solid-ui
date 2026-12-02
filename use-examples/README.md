# 使用案例 / Use examples

这里收录使用 `ew-solid-ui` 构建的项目，官网「指南 → 使用案例」页会自动展示本目录下的案例。
This directory powers the "Use cases" page on the docs site. Every merged case shows up automatically
after the next deploy.

## 怎么提交 / How to submit

1. 用 [提交案例](https://github.com/eveningwater/ew-solid-ui/issues/new?template=use-example.yml) 模板开一个 issue，
   填写项目名称、简介、在线地址 / 仓库地址、截图和作者信息。
2. 维护者确认后，会把 issue 内容整理成 `use-examples/<slug>.md` 并合并。
3. 合并到 `main` 后，`Deploy Docs` 自动重新构建并发布，无需额外操作。

1. Open an issue with the [use case template](https://github.com/eveningwater/ew-solid-ui/issues/new?template=use-example.yml).
2. A maintainer turns it into `use-examples/<slug>.md` and merges it.
3. The docs site rebuilds and deploys on merge — no extra steps.

## 文件格式 / File format

- 文件名必须是 kebab-case，作为案例的 slug，例如 `my-admin.md`。
- 以 `---` 包裹的 frontmatter 提供元信息，下面是 Markdown 正文（可选）。
- `README.md` 和以 `_` 开头的文件不会被收录；`_template.md` 供复制使用。

```md
---
title: 项目中文名
titleEn: Project name
summary: 一句话中文简介
summaryEn: One-line English summary
author: your-github-name
authorUrl: https://github.com/your-github-name
site: https://your-project.com
repo: https://github.com/you/your-project
screenshot: https://your-project.com/cover.png
tags: [admin, pro, charts]
components: [ProTable, ProForm, DataTable]
date: 2026-12-02
featured: false
---

## 项目简介

正文支持 Markdown，链接与图片会自动加上 `target="_blank"` / `loading="lazy"`。
原始 HTML 会被转义，请使用 Markdown 语法。
```

| 字段 / Field | 必填 / Required | 说明 / Notes |
| --- | --- | --- |
| `title` | ✅ | 中文标题；英文站点回落到它 / fallback for the English site |
| `titleEn` |  | 英文标题 / English title |
| `summary` | ✅ | 一句话简介 / one-line summary |
| `summaryEn` |  | 英文简介 |
| `author` | ✅ | GitHub 用户名或昵称 |
| `authorUrl` |  | 作者主页链接 |
| `site` / `repo` | 至少一个 | 在线地址 / 源码地址，必须是 http(s) |
| `screenshot` |  | 封面截图，建议 16:9、宽度 ≥ 800px；可填 http(s) 链接或 `images/` 下的相对路径 |
| `tags` |  | 标签，用于筛选，写成 `[admin, pro]` 或逗号分隔 |
| `components` |  | 用到的组件，会展示在详情里 |
| `date` | ✅ | `YYYY-MM-DD`，用于排序 |
| `featured` |  | `true` 时置顶 |

## 图片 / Images

图片统一放在 `use-examples/images/`，Markdown 里用相对路径即可：

```yaml
screenshot: images/cover.png
```

```md
![三味书屋](images/sanwei-study.png)
```

- 支持 `images/x.png`、`./images/x.png`，构建时会复制到 `docs/public/use-examples/images/`
  并改写成正确的站点相对路径
- 不要写 `/use-examples/...`，也不要在案例里引用仓库外的本地绝对路径
- 图片不存在、或 `screenshot` 既不是 http(s) 也不是 `images/` 相对路径时，构建会直接失败

## 本地校验 / Validate locally

```bash
node scripts/build-use-examples.mjs          # 校验并生成 docs/data/use-examples.generated.ts
node scripts/build-use-examples.mjs --check  # 只校验
```

字段缺失、链接不是 http(s)、日期格式错误都会直接报错，`pnpm docs:build` 也会执行同一套校验。
Missing fields, non-http(s) URLs and bad dates fail the build, including `pnpm docs:build`.