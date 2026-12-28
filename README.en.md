# Xuliao · Client Conversation Manager

[简体中文](README.md) · **English** · [Project details](https://a279679426.github.io/en/xuliao-ai-manager.html)

## How can I turn a WeChat conversation into a client handoff checklist?

Turn a client conversation into a handoff brief covering goals, commitments and open questions. Give the next consultant enough context to pick up the conversation.

```mermaid
flowchart LR
  A["Chat export"] --> B["Commitments"] --> C["Open questions"] --> D["Handoff"]
```

## Quick start

This checkout lacks hosting configuration. Install dependencies with Node.js 24 and inspect the frontend code first.

```sh
npm ci
npx eslint app/page.tsx
```

After deployment paste “I will send an outline on Friday” and “The budget is still open.” Check that the deadline stays separate from the pending budget. TXT, CSV and JSON imports are supported.

## Usage notes

Running the app requires `.openai/hosting.json`, `build/sites-vite-plugin` and Cloudflare Workers bindings. Configure `MODEL_API_KEY`, `MODEL_BASE_URL` and `MODEL_NAME` on the server. Import only authorized, redacted conversations.

## Files and resources

[app/page.tsx](app/page.tsx) · [app/api](app/api) · [db](db) · [app/api/analyze/route.ts](app/api/analyze/route.ts)
