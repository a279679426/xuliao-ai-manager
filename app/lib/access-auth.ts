import { env } from "cloudflare:workers";

const COOKIE_NAME = "xuliao_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;

function runtimeValue(key: "ACTIVATION_CODE" | "SESSION_SECRET") {
  const runtimeEnv = env as unknown as Record<string, string | undefined>;
  return runtimeEnv[key] || process.env[key] || "";
}

function toHex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function digest(value: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function safeEqual(left: Uint8Array, right: Uint8Array) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
}

async function signature(expiresAt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(runtimeValue("SESSION_SECRET")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`xuliao:${expiresAt}`)));
}

function readCookie(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const entry = cookieHeader.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${COOKIE_NAME}=`));
  return entry ? decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)) : "";
}

export async function isValidActivationCode(code: string) {
  const expected = runtimeValue("ACTIVATION_CODE");
  if (!expected || !code) return false;
  return safeEqual(await digest(code.trim().toUpperCase()), await digest(expected.trim().toUpperCase()));
}

export async function createSessionCookie(request?: Request) {
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const value = `${expiresAt}.${await signature(expiresAt)}`;
  const secure = !request || new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${SESSION_SECONDS}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function hasValidSession(request: Request) {
  const sessionSecret = runtimeValue("SESSION_SECRET");
  if (!sessionSecret) return false;
  const [expiresAt, suppliedSignature] = readCookie(request).split(".");
  if (!expiresAt || !suppliedSignature || Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(await digest(suppliedSignature), await digest(await signature(expiresAt)));
}

export async function requireSession(request: Request) {
  if (await hasValidSession(request)) return null;
  return Response.json({ error: "activation_required" }, { status: 401 });
}
