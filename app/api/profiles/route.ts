import { env } from "cloudflare:workers";
import { requireSession } from "../../lib/access-auth";

async function ensureSchema() {
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) return null;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS client_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      stage TEXT NOT NULL,
      profile_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS client_profiles_updated_idx ON client_profiles(updated_at)"),
  ]);
  return db;
}

export async function GET(request: Request) {
  const unauthorized = await requireSession(request);
  if (unauthorized) return unauthorized;
  const db = await ensureSchema();
  if (!db) return Response.json({ profiles: [] });
  const rows = await db.prepare("SELECT profile_json FROM client_profiles ORDER BY updated_at DESC LIMIT 100").all<{ profile_json: string }>();
  return Response.json({ profiles: (rows.results ?? []).map((row) => JSON.parse(row.profile_json)) });
}

export async function POST(request: Request) {
  const unauthorized = await requireSession(request);
  if (unauthorized) return unauthorized;
  const profile = await request.json() as { id?: string; name?: string; stage?: string };
  if (!profile.id || !profile.name || !profile.stage) return Response.json({ error: "客户资料不完整" }, { status: 400 });
  const db = await ensureSchema();
  if (!db) return Response.json({ saved: false, reason: "database_unavailable" });
  const now = new Date().toISOString();
  await db.prepare(`INSERT INTO client_profiles (id, name, stage, profile_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET name = excluded.name, stage = excluded.stage, profile_json = excluded.profile_json, updated_at = excluded.updated_at`)
    .bind(profile.id, profile.name, profile.stage, JSON.stringify(profile), now, now).run();
  return Response.json({ saved: true });
}
