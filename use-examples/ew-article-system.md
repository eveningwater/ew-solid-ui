---
title: 诗文小集
titleEn: Xishui's poetry & prose collection
summary: 夕水的个人诗文作品集：分类浏览、全文检索、阅读榜单与后台发布。
summaryEn: A personal poetry and prose collection with categories, full-text search, rankings and an admin studio.
author: eveningwater
authorUrl: https://github.com/eveningwater
site: https://article.eveningwater.com/
screenshot: images/ew-article-system.webp
tags: [article, blog, admin]
components: [DataTable, Markdown, Upload, ColorPicker, DatePicker, Pagination, Modal, Segmented, StatusBadge, SliderCaptcha, Toasts]
date: 2026-12-02
featured: false
---

## 项目简介

「诗文小集」是夕水的个人诗文作品集。前台支持按类型、标签、关键词浏览，提供全文检索、阅读榜单与访问统计；
后台支持文章批量导入、版本管理、标签维护和站点数据看板。全站使用 SolidJS + ew-solid-ui 构建，
前后端分离，登录接入统一 SSO。

## 用到的能力

- 数据展示：`DataTable`、`Pagination`、`StatusBadge`、`Tag`
- 表单与录入：`InputField`、`TextareaField`、`Select`、`AutoComplete`、`DatePicker`、`DateTimePicker`、`Upload`、`ColorPicker`
- 内容呈现：`Markdown`、`EWImage`
- 交互反馈：`Modal`、`Toasts`、`confirmDialog`、`Segmented`、`ChipGroup`
- 安全：`SliderCaptcha` 人机校验

## 实践经验

- 长文页的朗读、图片压缩收在业务侧按需加载，首屏不引入额外依赖
- Markdown 渲染、目录与代码高亮统一走库里的 `Markdown` 组件，样式与站点主题共用同一套设计令牌
- 列表页用 `DataTable` + 服务端分页，筛选状态写进 URL，刷新和分享都能还原