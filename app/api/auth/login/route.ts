import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { createSession } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";

// Hash of a random string, compared against when the email is unknown so timing doesn't reveal which emails exist.
const DUMMY = bcrypt.hashSync("not-a-real-password", 12);
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  if (!rateLimit(`login:${ip}:${parsed.data.email}`, 8, 15 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY);
  if (!user || !ok || user.status !== "ACTIVE") return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  await createSession({ uid: user.id, role: user.role });
  return NextResponse.json({ ok: true, redirect: user.role === "ADMIN" ? "/admin" : "/dashboard" });
}
