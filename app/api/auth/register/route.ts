import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validation";
import { createSession } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";
import { makeSlug } from "@/lib/slug";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`reg:${ip}`, 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const d = parsed.data;
  if (await db.user.findUnique({ where: { email: d.email } })) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  const user = await db.user.create({
    data: {
      email: d.email, passwordHash: await bcrypt.hash(d.password, 12), role: "COUPLE",
      wedding: { create: { slug: makeSlug(d.brideName, d.groomName), brideName: d.brideName, groomName: d.groomName, weddingDate: d.weddingDate } },
    },
  });
  await createSession({ uid: user.id, role: "COUPLE" });
  return NextResponse.json({ ok: true });
}
