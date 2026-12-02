---
title: Admin 后台模板（官方示例）
titleEn: Admin console template (official)
summary: 基于 ew-solid-ui + ew-solid-pro 的后台模板，包含布局、权限、CRUD、值班表与图表。
summaryEn: An admin template built on ew-solid-ui and ew-solid-pro with layout, auth, CRUD, a duty roster and charts.
author: eveningwater
authorUrl: https://github.com/eveningwater
site: https://eveningwater.github.io/ew-solid-ui/admin/
repo: https://github.com/eveningwater/ew-solid-ui
screenshot: images/official-admin-template.webp
tags: [admin, pro, charts]
components: [ProLayout, ProTable, ProForm, ProDutyRoster]
date: 2026-12-02
featured: true
---

## 项目简介

这是 `ew-solid-ui` 仓库自带的在线后台演示，用来验证组件库在真实后台场景下的组合效果。它把
布局、权限、增删改查、值班表和图表串成一条完整链路，也是新项目用 CLI 脚手架生成的默认模板。

## 用到的能力

- 布局与导航：`ProLayout`，侧边栏、面包屑和账号菜单开箱即用
- 数据展示：`ProTable` / `DataTable`，含排序、树形、行编辑与虚拟滚动
- 表单：`ProForm` 配合 `Form`，同一份 schema 生成查询区和编辑弹窗
- 业务组件：`ProDutyRoster` 值班表，支持按日期聚合发布与恢复
- 图表：`ew-solid-charts` 的 ECharts 封装

## 本地体验

```bash
pnpm create ew-solid-ui
# 选择 admin 模板，安装后 pnpm dev
```