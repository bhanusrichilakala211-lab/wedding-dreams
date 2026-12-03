import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
export type Session = { uid: string; role: "COUPLE" | "ADMIN" };
const COOKIE = "wd_session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export async function createSession(s: Session) {
  const token = await new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("7d").sign(key());
  cookies().set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}
export function destroySession() { cookies().delete(COOKIE); }
export async function getSession(): Promise<Session | null> {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try { const { payload } = await jwtVerify(t, key()); return { uid: payload.uid as string, role: payload.role as Session["role"] }; }
  catch { return null; }
}
/** Use in every protected API handler/page. Re-checks the DB so suspended users lose access immediately. */
export async function requireUser(role?: Session["role"]) {
  const s = await getSession();
  if (!s) return null;
  const { db } = await import("./db");
  const user = await db.user.findUnique({ where: { id: s.uid } });
  if (!user || user.status !== "ACTIVE" || (role && user.role !== role)) return null;
  return user;
}
