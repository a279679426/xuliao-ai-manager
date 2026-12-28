import { env } from "cloudflare:workers";
import { requireSession } from "../../lib/access-auth";

type Analysis = {
  name: string;
  role: string;
  stage: "执行中" | "待跟进" | "有风险" | "已完成";
  temperature: string;
  nextFollowup: string;
  summary: string;
  tags: string[];
  motivations: string[];
  communication: string;
  concerns: string[];
  blockers: string[];
  confidence: number;
  commitments: Array<{
    id: string;
    title: string;
    owner: "我方" | "客户";
    due: string;
    status: "待处理" | "进行中" | "已完成" | "已逾期";
    evidence: string;
  }>;
  goals: Array<{ title: string; target: string; progress: number; status: string }>;
  timeline: Array<{ date: string; title: string; detail: string; type: "message" | "delivery" | "risk" }>;
};

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    role: { type: "string" },
    stage: { type: "string", enum: ["执行中", "待跟进", "有风险", "已完成"] },
    temperature: { type: "string" },
    nextFollowup: { type: "string" },
    summary: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    motivations: { type: "array", items: { type: "string" } },
    communication: { type: "string" },
    concerns: { type: "array", items: { type: "string" } },
    blockers: { type: "array", items: { type: "string" } },
    confidence: { type: "integer", minimum: 0, maximum: 100 },
    commitments: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "string" }, title: { type: "string" }, owner: { type: "string", enum: ["我方", "客户"] },
          due: { type: "string" }, status: { type: "string", enum: ["待处理", "进行中", "已完成", "已逾期"] }, evidence: { type: "string" },
        },
        required: ["id", "title", "owner", "due", "status", "evidence"],
      },
    },
    goals: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { title: { type: "string" }, target: { type: "string" }, progress: { type: "integer", minimum: 0, maximum: 100 }, status: { type: "string" } },
        required: ["title", "target", "progress", "status"],
      },
    },
    timeline: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: { date: { type: "string" }, title: { type: "string" }, detail: { type: "string" }, type: { type: "string", enum: ["message", "delivery", "risk"] } },
        required: ["date", "title", "detail", "type"],
      },
    },
  },
  required: ["name", "role", "stage", "temperature", "nextFollowup", "summary", "tags", "motivations", "communication", "concerns", "blockers", "confidence", "commitments", "goals", "timeline"],
};

function isAnalysis(value: unknown): value is Analysis {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Analysis>;
  return typeof item.name === "string"
    && typeof item.role === "string"
    && typeof item.stage === "string"
    && typeof item.temperature === "string"
    && typeof item.nextFollowup === "string"
    && typeof item.summary === "string"
    && typeof item.communication === "string"
    && typeof item.confidence === "number"
    && Array.isArray(item.tags)
    && Array.isArray(item.motivations)
    && Array.isArray(item.concerns)
    && Array.isArray(item.blockers)
    && Array.isArray(item.commitments)
    && Array.isArray(item.goals)
    && Array.isArray(item.timeline);
}

export async function POST(request: Request) {
  const unauthorized = await requireSession(request);
  if (unauthorized) return unauthorized;
  try {
    const body = await request.json() as { content?: string; customerName?: string };
    const content = body.content?.trim() ?? "";
    const customerName = body.customerName?.trim() || "新客户";
    if (!content) return Response.json({ error: "请提供聊天内容" }, { status: 400 });
    if (content.length > 250_000) return Response.json({ error: "单次内容最多 25 万字符，请分批导入" }, { status: 413 });

    const runtimeEnv = env as unknown as Record<string, string | undefined>;
    const apiKey = runtimeEnv.MODEL_API_KEY || process.env.MODEL_API_KEY || runtimeEnv.OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    const baseUrl = (runtimeEnv.MODEL_BASE_URL || process.env.MODEL_BASE_URL || runtimeEnv.OPENAI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = runtimeEnv.MODEL_NAME || process.env.MODEL_NAME || runtimeEnv.OPENAI_MODEL || process.env.OPENAI_MODEL || "gpt-5.6";
    const apiStyle = runtimeEnv.MODEL_API_STYLE || process.env.MODEL_API_STYLE || (baseUrl.includes("api.deepseek.com") ? "chat_completions" : "responses");
    if (!apiKey) {
      return Response.json({ error: "model_not_configured", message: "AI 大模型尚未配置，请先填写模型配置文件。" }, { status: 503 });
    }

    const instructions = `你是咨询陪跑团队的会话分析助手。今天是 ${new Date().toISOString().slice(0, 10)}。从聊天中提取后续跟进真正需要的信息。必须遵守：
1. 严格区分已发生事实、明确承诺与推断；不确定就写“待确认”，不要补造日期、身份或进度。
2. “我方”指顾问/账号运营者，“客户”指被服务者。每条承诺保留不超过 90 字的原文证据。
3. 不推断健康、政治、宗教、性取向等敏感属性；只保留服务交付直接相关的信息。
4. 目标必须可验收；进度仅在聊天有依据时估算，否则使用 0–20 并注明待确认。
5. 输出简洁中文。摘要 100–180 字，标签最多 5 个，时间线最多 5 条，承诺最多 8 条。`;
    const input = `当前客户名称：${customerName}\n\n微信聊天记录：\n${content}`;

    const response = apiStyle === "chat_completions"
      ? await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            stream: false,
            max_tokens: 4096,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: `${instructions}\n必须只输出一个合法 JSON 对象，字段严格遵守下面的 JSON Schema，不要输出 Markdown：\n${JSON.stringify(schema)}` },
              { role: "user", content: input },
            ],
          }),
        })
      : await fetch(`${baseUrl}/responses`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            store: false,
            instructions,
            input,
            text: { format: { type: "json_schema", name: "conversation_profile", strict: true, schema } },
          }),
        });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Model response error", response.status, detail.slice(0, 500));
      return Response.json({ error: "model_request_failed", message: `大模型请求失败（${response.status}），请检查接口地址、模型名和密钥。` }, { status: 502 });
    }

    const payload = await response.json() as {
      output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string; refusal?: string }> }>;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const contentItems = payload.output?.flatMap((item) => item.content ?? []) ?? [];
    const refusal = contentItems.find((item) => item.type === "refusal")?.refusal;
    if (refusal) return Response.json({ error: "model_refusal", message: "大模型拒绝分析这段内容，请先移除敏感或无关信息。" }, { status: 422 });
    const outputText = apiStyle === "chat_completions"
      ? payload.choices?.[0]?.message?.content
      : contentItems.find((item) => item.type === "output_text")?.text;
    if (!outputText) return Response.json({ error: "empty_model_output", message: "大模型没有返回可用结果，请重试。" }, { status: 502 });
    const profile = JSON.parse(outputText) as unknown;
    if (!isAnalysis(profile)) return Response.json({ error: "invalid_model_output", message: "大模型返回的画像结构不完整，请重试。" }, { status: 502 });
    return Response.json({ profile, model, apiStyle });
  } catch (error) {
    console.error("Analyze route failed", error);
    return Response.json({ error: "analysis_failed", message: "大模型结果解析失败，请检查模型协议与 JSON 输出能力。" }, { status: 502 });
  }
}
