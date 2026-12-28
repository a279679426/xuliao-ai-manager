import { env } from "cloudflare:workers";
import { requireSession } from "../../../lib/access-auth";

export async function GET(request: Request) {
  const unauthorized = await requireSession(request);
  if (unauthorized) return unauthorized;
  const runtimeEnv = env as unknown as Record<string, string | undefined>;
  const configured = Boolean(runtimeEnv.MODEL_API_KEY || process.env.MODEL_API_KEY || runtimeEnv.OPENAI_API_KEY || process.env.OPENAI_API_KEY);
  const baseUrl = runtimeEnv.MODEL_BASE_URL || process.env.MODEL_BASE_URL || runtimeEnv.OPENAI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  const model = runtimeEnv.MODEL_NAME || process.env.MODEL_NAME || runtimeEnv.OPENAI_MODEL || process.env.OPENAI_MODEL || "gpt-5.6";
  const apiStyle = runtimeEnv.MODEL_API_STYLE || process.env.MODEL_API_STYLE || (baseUrl.includes("api.deepseek.com") ? "chat_completions" : "responses");
  return Response.json({ configured, model, apiStyle });
}
