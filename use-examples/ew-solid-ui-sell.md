---
title: 粥品香坊外卖（ew-solid-ui-sell）
titleEn: Mobile food ordering (ew-solid-ui-sell)
summary: 用 Solid.js + ew-solid-ui 重写的移动端外卖应用，界面、交互与数据形态对齐经典 vue-sell，组件层尽量换成 ew-solid-ui。
summaryEn: A mobile food-ordering app rebuilt with Solid.js and ew-solid-ui, keeping the UI, interactions and data shape of the classic vue-sell while swapping the component layer for ew-solid-ui.
author: ew-solid-ui
authorUrl: https://github.com/ew-solid-ui
site: https://ew-solid-ui.github.io/ew-solid-ui-sell/
repo: https://github.com/ew-solid-ui/ew-solid-ui-sell
screenshot: images/ew-solid-ui-sell.webp
tags: [mobile, ecommerce, demo]
components: [Layout, Tabs, List, Menu, Drawer, Modal, Rate, Badge, Avatar, EWImage]
date: 2026-12-16
featured: false
---

## 项目简介

`ew-solid-ui-sell` 是把黄轶的经典课程项目 `vue-sell` 用 Solid.js + TypeScript 重写的版本：商品列表、
分类侧栏、评价页、商家页、购物车与商品详情弹层都按原版还原，数据形态也保持一致，差异在于组件层
尽量替换成 `ew-solid-ui` 的实现，用来验证这套组件在移动端真实业务里的组合效果。

它同时是一个「移动端适配」的参考实现：外层用 `Layout` 固定手机宽度并居中，桌面浏览时不会把
移动布局摊成整屏。

## 用到的能力

- 结构与适配：`Layout` / `LayoutHeader` / `LayoutContent` / `LayoutFooter` 加 `Flex`，外层固定手机宽度
- 导航与切换：`Tabs` 承载商品 / 评论 / 商家三个页签，`Menu` 渲染左侧分类与排序
- 列表与商品：`List` 展示商品与评价，`EWImage` 负责商品图，`Rate` 显示评分，`Badge` / `Tag` / `Avatar` 组合店铺信息
- 交互层：`Drawer` 做商品详情与购物车，`Modal` 做提示，`Button` / `Checkbox` 复用库内样式
- 主题：`ThemeProvider` + 设计令牌，暗色模式直接跟随系统

## 本地体验

```bash
git clone https://github.com/ew-solid-ui/ew-solid-ui-sell.git
cd ew-solid-ui-sell
pnpm install
pnpm dev
```

在线体验：<https://ew-solid-ui.github.io/ew-solid-ui-sell/>

## 踩坑或经验

- 移动端弹层要注意底部安全区，`Drawer` 的底部操作条建议叠加 `env(safe-area-inset-bottom)`
- 商品列表滚动位置与分类联动时，用信号驱动 `List` 的滚动容器，避免在 `For` 里直接操作 DOM
- `Layout` 的窄宽度容器是纯 CSS 约束，路由切换不会重建外层，切页时动画更稳定