# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

一款由 AI 驱动的周报生成工具。可对接 GitHub，借助 AI 对代码提交记录进行汇总，并生成可对外分享的报告页面。

## 技术栈

- Next.js 15（应用路由模式）+ TypeScript
- Tailwind CSS 负责页面样式
- NextAuth.js 实现 GitHub 第三方登录授权
- 调用 MINMAX 开发的 API 接口完成内容总结

## 代码规范

- 优先使用服务端组件，仅在必要时添加 use client 标识
- 接口统一放置在 app/api/ 目录下，采用路由处理器写法
- 优先使用命名导出
- 接口路由必须使用 try-catch 捕获异常

## 测试要求

- 代码提交前执行 npm run lint 完成代码检查
- 开发界面前，先通过 curl 工具测试所有接口路由

## Commands

```bash
npm run dev      # 启动开发服务器
npm run build    # 生产构建
npm run start    # 启动生产服务器
npm run lint     # 代码检查
./scripts/generate-report.sh  # 生成周报
```

## Skills

- `/weekly-report` — 生成本周周报（需先完成 GitHub OAuth 登录）

## Architecture

### App Router Structure
- `src/app/` — Next.js App Router 页面和布局
- `src/app/api/` — API 路由处理器
- `src/components/` — 可复用 UI 组件
- `src/lib/` — 工具函数（GitHub API、Markdown 处理）
- `src/types/` — TypeScript 类型定义

### 目录别名
- `@/*` 指向 `src/` 目录