---
title: 獭米部署平台
titleEn: Tami deploy platform
summary: 面向内部的部署控制台，统一认证登录后管理发布流程，前端使用 SolidJS + ew-solid-ui。
summaryEn: An internal deployment console with unified SSO login and release management, built with SolidJS and ew-solid-ui.
author: aulence
authorUrl: https://github.com/aulence
site: https://deploy.tami-network.com/
screenshot: images/deploy-tami-network.webp
tags: [deploy, admin, tool]
components: [Button, InputField, Modal, Card, DataTable]
date: 2026-12-14
featured: false
---

## 项目简介

「獭米部署平台」是成都獭米网络科技有限公司内部的部署控制台。登录入口接入统一用户中心（SSO），
认证成功后自动跳回控制台，账号与角色由统一用户中心分配。前端使用 SolidJS + ew-solid-ui 构建，
主题与品牌色全部走设计令牌。

## 用到的能力

- 登录入口：`Button` 触发统一认证跳转，`InputField` 承载表单输入与校验反馈
- 控制台：`Card` 组织面板信息，`Modal` 处理确认与编辑弹窗
- 数据展示：`DataTable` 呈现列表数据
- 主题：`var(--ew-*)` 令牌统一配色，登录页与控制台共用一套视觉

## 实践经验

- 登录页保持轻量：只依赖 `Button` 与表单组件，不在首屏引入图表、编辑器等重依赖
- SSO 回调页不持有全局登录态，回到控制台后再拉取用户与权限，避免回调失败时残留半登录状态
- 弹窗与表单的校验反馈统一用库里的字段状态，业务侧只关心错误文案，不重复写样式