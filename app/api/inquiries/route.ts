import { z } from "zod";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";

const brief = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(150),
  email: z.string().trim().email().max(254),
  country: z.string().trim().max(100),
  project: z.enum([
    "Branding",
    "Packaging",
    "Social media",
    "Multiple services",
    "Branding + Packaging",
    "Branding + Social media",
    "Packaging + Social media",
    "Branding + Packaging + Social media",
    "Other",
  ]),
  description: z.string().trim().min(1).max(3500),
  budget: z.string().trim().max(75),
  launch: z.string().trim().max(70),
  // Preserve 600 characters for links plus the selected portfolio titles.
  references: z.string().trim().max(800),
  language: z.enum(["en", "es"]),
  website: z.literal(""),
});

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 30000) {
    return new Response(null, { status: 413 });
  }
  const data = brief.safeParse(await request.json().catch(() => null));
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
