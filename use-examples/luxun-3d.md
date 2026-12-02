---
title: 鲁迅故里 · 3D 游学
titleEn: Lu Xun's Hometown · 3D Study Tour
summary: 用 Three.js + SolidJS 还原绍兴鲁迅故里，在可交互的 3D 场景中漫游百草园、三味书屋与江南台门。
summaryEn: A 3D study tour of Lu Xun's hometown built with Three.js and SolidJS, roaming Baicao Garden, Sanwei Study and Jiangnan courtyards.
author: eveningwater
authorUrl: https://github.com/eveningwater
site: https://luxun-3d.traesite.cn/
screenshot: images/luxun-3d.webp
tags: [3d, threejs, education, narrative]
components: [Button, Modal, Tooltip, Spin, Toasts, LocaleProvider]
date: 2026-12-02
featured: false
---

## 项目简介

「鲁迅故里 · 3D 游学」用 Three.js 还原绍兴鲁迅故里历史文化街区，包含鲁迅祖居、三味书屋、
鲁迅故居、百草园与鲁迅纪念馆五处场景。支持自动导览、自由漫游、昼夜切换、室内视角、
空间标签与小地图，把《从百草园到三味书屋》的原文段落放回对应的空间里。

## 用到的能力

- 界面层：`Button`、`Modal`、`Tooltip`、`Spin`、`Toasts`、`LocaleProvider`
- 3D 场景：程序化生成台门、院落与植被，ACES Filmic 色调映射，Raycaster 拾取空间热点
- 移动端：虚拟按键、准星交互、小地图与空间标签
- 生命周期：`onMount` 初始化场景控制器，`onCleanup` 释放渲染器与事件监听

## 实践经验

- 3D 渲染与 Solid 响应式分层：控制器通过回调把选中景点、时间、进度抛给 UI，
  避免每帧都触发响应式更新
- 植被用 `InstancedMesh` 合批，控制 draw call；室内外切换用过渡遮罩掩盖加载
- 浮层 UI 全部使用 ew-solid-ui 组件，主题令牌与场景的昼夜色调一起切换