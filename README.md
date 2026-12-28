# 续聊 AI 会话管家 / xuliao-ai-manager

简体中文 · [English](README.en.md)

**整理多次 AI 对话，并用结构化背景帮助下次接着聊。**

Organize and continue AI conversations.

适合需要跨会话找回项目背景、整理记录和继续旧任务的使用者。

## 项目入口

[package.json](package.json)

## 当前范围

源码包含应用和数据层。

---

<!-- catalog-intro-end -->
## 续聊 · AI 会话管家

面向咨询、陪跑与高客单服务团队的会话工作台。导入微信聊天文本后，系统提炼客户画像、双方承诺、交付目标、进度、风险和下一步建议。

## 当前 MVP

- 支持 TXT、JSON、CSV 文件或粘贴文本
- OpenAI Responses API + Structured Outputs
- 只使用真实大模型分析；未配置或调用失败时明确报错，不使用规则兜底
- 原始聊天不落库，只保存结构化客户资料到 D1
- 承诺保留原文证据，支持我方/客户归属与进度更新
- 导入前强制确认会话参与者授权
- 团队激活码登录，服务端签发 30 天安全会话

## 微信数据边界

微信 PC 备份通常是加密的私有格式，本项目不绕过加密或直接读取微信数据库。MVP 接收用户通过合规工具导出的文本/JSON/CSV。正式商业化前建议提供独立的本地脱敏导入器，并完成隐私政策、授权留痕、删除机制和团队权限控制。

## 模型配置

打开 `.env.local`，填写 `MODEL_API_KEY`、`MODEL_BASE_URL` 和 `MODEL_NAME`。系统支持 OpenAI Responses API，也会为 DeepSeek 自动切换至 Chat Completions JSON 输出。生产环境通过 Sites 的运行时变量配置；不要把密钥写进前端代码或提交到版本库。

`ACTIVATION_CODE` 与 `SESSION_SECRET` 同样只配置在服务端。前者是团队成员输入的激活码，后者用于签发不可伪造的登录会话。
