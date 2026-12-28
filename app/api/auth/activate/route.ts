import { createSessionCookie, isValidActivationCode } from "../../../lib/access-auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { code?: string };
  if (!await isValidActivationCode(body.code || "")) {
    return Response.json({ error: "激活码不正确" }, { status: 401 });
  }
  return new Response(JSON.stringify({ activated: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": await createSessionCookie(request) },
  });
}
