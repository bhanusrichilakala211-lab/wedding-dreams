import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { dreamSchema } from "@/lib/dreamSchema";
async function owned(id: string) {
  const user = await requireUser("COUPLE");
  if (!user) return null;
  // Ownership enforced in the query itself: a couple can never touch another couple's dream.
  return db.dream.findFirst({ where: { id, wedding: { ownerId: user.id } } });
}
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const dream = await owned(params.id);
  if (!dream) return NextResponse.json({ error: "Dream not found." }, { status: 404 });
  const parsed = dreamSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  await db.dream.update({ where: { id: dream.id }, data: parsed.data });
  return NextResponse.json({ ok: true });
}
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const dream = await owned(params.id);
  if (!dream) return NextResponse.json({ error: "Dream not found." }, { status: 404 });
  if (await db.contribution.count({ where: { dreamId: dream.id, status: "PAID" } }))
    return NextResponse.json({ error: "This dream has received contributions, so it can't be deleted. Hide or close it instead." }, { status: 409 });
  await db.$transaction([db.payment.deleteMany({ where: { contribution: { dreamId: dream.id } } }), db.contribution.deleteMany({ where: { dreamId: dream.id } }), db.dream.delete({ where: { id: dream.id } })]);
  return NextResponse.json({ ok: true });
}
