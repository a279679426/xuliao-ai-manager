import { hasValidSession } from "../../../lib/access-auth";

export async function GET(request: Request) {
  return Response.json({ activated: await hasValidSession(request) });
}
