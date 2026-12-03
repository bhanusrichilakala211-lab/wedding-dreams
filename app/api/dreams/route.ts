import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { dreamSchema } from "@/lib/dreamSchema";
export async function POST(req: Request) {
  const user = await requireUser("COUPLE");
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const parsed = dreamSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const w = await db.wedding.findUnique({ where: { ownerId: user.id } });
  if (!w) return NextResponse.json({ error: "No wedding profile." }, { status: 404 });
  await db.dream.create({ data: { ...parsed.data, weddingId: w.id, sortOrder: await db.dream.count({ where: { weddingId: w.id } }) } });
  return NextResponse.json({ ok: true });
}
