import { parseRequest } from "@/app/requests";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 30000) {
    return new Response(null, { status: 413 });
  }
  const data = parseRequest(await request.json().catch(() => null));
  if (!data.success) return new Response(null, { status: 400 });
  const { website, ...fields } = data.data;
  try {
    await getDb()
      .insert(inquiries)
      .values({ ...fields, receivedAt: new Date() })
      .onConflictDoNothing({ target: inquiries.id });
    return Response.json({ received: true });
  } catch {
    return new Response(null, { status: 503 });
  }
}
