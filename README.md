# 续聊 · AI 会话管家

**简体中文** · [English](README.en.md) · [项目详情](https://a279679426.github.io/xuliao-ai-manager.html)

## 微信聊天太长，换人接手客户前怎么整理未完成的承诺？

把散落在聊天记录里的交付目标、双方承诺和未决事项整理到一起，方便咨询团队在下一次沟通前快速接手。

```mermaid
flowchart LR
  A["会话文本"] --> B["承诺与期限"] --> C["待确认事项"] --> D["客户交接"]
```

## 快速开始

当前副本缺少托管配置。先在 Node.js 24 下安装依赖并检查前端源码。

```sh
npm ci
npx eslint app/page.tsx
```

部署后可粘贴「周五给你一版大纲」「好的，预算还要再确认」，检查交期和待定预算是否分开。也可导入 TXT、CSV 或 JSON。

## 使用说明

运行需要 `.openai/hosting.json`、`build/sites-vite-plugin` 和 Cloudflare Workers 绑定。服务端配置 `MODEL_API_KEY`、`MODEL_BASE_URL` 和 `MODEL_NAME`。只导入已获授权并脱敏的文本。

## 相关文件

[app/page.tsx](app/page.tsx) · [app/api](app/api) · [db](db) · [app/api/analyze/route.ts](app/api/analyze/route.ts)
