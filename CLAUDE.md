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

## 周报生成 (/weekly-report)

在任何 Claude Code session 中，输入 `@weekly-report` 可以触发周报生成流程。

### 执行步骤
1. 检查开发服务器是否运行，启动（如需要）
2. 调用 `/api/github/commits` 获取本周 GitHub 提交记录
3. 调用 `/api/summary` 生成 AI 摘要
4. 在浏览器打开报告页面
5. 显示可分享的 URL

### 使用方式
```
@weekly-report 生成本周周报
```

### 前提条件
- 开发服务器运行中（端口 3001）
- 已完成 GitHub OAuth 登录
- `.env.local` 中配置了 `GITHUB_TOKEN` 和 `MINMAX_TOKEN`

### API 端点
- `GET /api/github/commits` — 获取本周提交记录（需登录）
- `POST /api/summary` — 生成 AI 摘要
- `POST /api/goals` — 保存周报到本地

## Architecture

### App Router Structure
- `src/app/` — Next.js App Router 页面和布局
- `src/app/api/` — API 路由处理器
- `src/components/` — 可复用 UI 组件
- `src/lib/` — 工具函数（GitHub API、Markdown 处理）
- `src/types/` — TypeScript 类型定义

### 目录别名
- `@/*` 指向 `src/` 目录