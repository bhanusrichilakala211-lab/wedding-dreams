import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
const url = z.string().url().max(500).or(z.literal("")).transform(v => v || null);
const schema = z.object({
  brideName: z.string().trim().min(1).max(60), groomName: z.string().trim().min(1).max(60),
  weddingDate: z.coerce.date(), location: z.string().trim().max(120).optional().transform(v => v || null),
  welcomeMessage: z.string().trim().max(600).optional().transform(v => v || null),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,40}$/, "Use 3–40 letters, numbers or hyphens for the link"),
  coverImageUrl: url.optional(), profileImageUrl: url.optional(), isPublished: z.boolean(),
}).strict();
export async function PUT(req: Request) {
  const user = await requireUser("COUPLE");
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const clash = await db.wedding.findFirst({ where: { slug: parsed.data.slug, NOT: { ownerId: user.id } } });
  if (clash) return NextResponse.json({ error: "That link is taken. Try another." }, { status: 409 });
  const w = await db.wedding.update({ where: { ownerId: user.id }, data: parsed.data });
  return NextResponse.json({ ok: true, slug: w.slug });
}
