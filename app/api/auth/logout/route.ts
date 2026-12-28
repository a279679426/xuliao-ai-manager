import { clearSessionCookie } from "../../../lib/access-auth";

export async function POST() {
  return new Response(JSON.stringify({ signedOut: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": clearSessionCookie() },
  });
}
