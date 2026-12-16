---
title: 黑雨：安魂曲（black-rain-requiem）
titleEn: BLACK RAIN · REQUIEM (black-rain-requiem)
summary: 用 Solid.js + Three.js + ew-solid-ui 打造的第一人称波次生存射击，雨夜旧城的场景、武器、特效与音效全部程序化生成。
summaryEn: A first-person wave-survival shooter built with Solid.js, Three.js and ew-solid-ui, with the rain-soaked city, weapons, effects and audio all generated procedurally.
author: ew-solid-ui
authorUrl: https://github.com/ew-solid-ui
site: https://ew-solid-ui.github.io/black-rain-requiem/
repo: https://github.com/ew-solid-ui/black-rain-requiem
screenshot: images/black-rain-requiem.webp
tags: [game, threejs, 3d, webgl]
components: [Button, Card, ControlPanel, Flex, Grid, Kbd, Layout, List, Modal, Progress, Select, Slider, Statistic, Switch, Tag, Text]
date: 2026-12-16
featured: false
---

## 项目简介

`black-rain-requiem` 是一款纯前端的第一人称波次生存射击：雨夜中的旧城已被感染者占据，
玩家驻守旧邮局街，用一把 VXR-30 全自动步枪顶住一波强过一波的感染潮。场景建筑、霓虹灯、
路面积水、雨幕、闪电、火焰与 WebAudio 音效全部由代码生成，感染者网格数据随项目本地打包，
没有后端服务，也不依赖外部资源 CDN。

UI 层（标题页、战斗 HUD、暂停菜单、设置面板、结算页）几乎全部由 `ew-solid-ui` 搭建，
三维战斗在 Three.js 里跑，两者通过回调与信号解耦。

## 用到的能力

- 布局与骨架：`Layout` / `Flex` / `Grid` 铺标题页与结算页，`Card` 承载行动简报与统计分栏
- 战斗 HUD：`Progress` 画生命与换弹进度，`Statistic` 展示波次、剩余感染者和得分，`Tag` 标注武器状态
- 设置面板：`Slider` 调灵敏度与主音量，`Select` 选渲染质量，`Switch` 控制减少闪电，`ControlPanel` 统一栅格与间距
- 交互与提示：`Button` 做开始 / 继续 / 重开，`Modal` 做暂停与结算弹层，`Kbd` 排操作说明，`List` 列按键表
- 文本与图标：`Text` / `Title` 配合设计令牌处理标题层级与暗色对比度
- 状态持久化：`ew-solid-ui/headless` 的 `useStorage` 保存设置、最高分与静音状态

## 本地体验

```bash
git clone https://github.com/ew-solid-ui/black-rain-requiem.git
cd black-rain-requiem
pnpm install
pnpm dev
```

在线体验：<https://ew-solid-ui.github.io/black-rain-requiem/>

需要桌面浏览器、键盘鼠标与指针锁定；手机可以打开页面，但无法正常游玩，建议戴耳机。

## 踩坑或经验

- 渲染循环与响应式要分层：`Game.ts` 每帧只更新 Three.js 对象，HUD 数值按变化节流写回信号，
  否则 60 帧的刷新会把 Solid 的更新队列打满
- 指针锁定丢失时必须自动暂停，`Esc` 与切标签页都要覆盖，否则玩家回来时角色已经在挨打
- 游戏内 UI 大量是半透明浮层，暗色令牌要单独覆写一层，避免标题页与 HUD 共用同一套对比度假设
- 大体积二进制模型（约 4 MB）要在 `onMount` 里异步解码，加载完成前不生成感染者，避免首屏卡顿