---
title: ew-solid-ui 深度求索对话 Demo
titleEn: DeepSeek Chat Demo
summary: 用 SolidJS + ew-solid-ui 1:1 复刻 DeepSeek 官方对话界面，覆盖流式回复、深度思考、联网搜索、附件上传与多会话管理。
summaryEn: A 1:1 replica of DeepSeek's chat UI built with SolidJS and ew-solid-ui, covering streaming replies, deep thinking, web search, attachments and multi-session history.
author: eveningwater
authorUrl: https://github.com/eveningwater
site: https://eveningwater.github.io/ew-solid-ui-deepseek-chat-demo/
repo: https://github.com/eveningwater/ew-solid-ui-deepseek-chat-demo
screenshot: images/deepseek-chat-demo.webp
tags: [ai, chat, demo]
components: [Button, Icon, Tooltip, Dropdown, Modal, Select, InputField, Toast, Markdown]
date: 2026-12-03
featured: false
---

## 项目简介

「DeepSeek Chat Demo」把官方对话界面完整复刻到 SolidJS：流式回复、深度思考、联网搜索、
重新生成、继续生成、编辑提问、消息分支与版本切换、图片与文档附件、语音输入与朗读、
会话重命名与 ZIP 导入导出、深浅色与中英文切换都包含在内。

业务层自己实现对话输入区、消息时间线、附件卡片、SSE 解析与持久化，通用能力全部来自
`ew-solid-ui`，用来验证组件库在真实 AI 场景里的边界。

## 用到的能力

- 通用 UI：`Button`、`Icon`（含 `upload-picture` 多色插画）、`Tooltip`、`Dropdown`、
  `Modal`、`Select`、`InputField`、`Toast`
- 内容渲染：`Markdown`，配合 `mathInline` / `mathBlock` / `citation` 钩子接入 KaTeX、
  Mermaid 与引用角标
- 状态层：`createMemoryStore`（`ew-solid-ui/headless`）在组件外读写会话、设置与附件状态
- 主题与移动端：`ThemeProvider` + 设计令牌切换深浅色，安全区适配移动端底部输入区

## 实践经验

- SSE 流式回复按帧写入 `createMemoryStore`，消息列表只订阅当前会话，避免整页重渲染
- Markdown 的数学与引用钩子交给业务层渲染，组件库只负责解析与占位，KaTeX / Mermaid 按需加载
- 附件、语音、朗读等能力各自封装成 service，UI 组件保持无业务依赖，方便替换后端实现