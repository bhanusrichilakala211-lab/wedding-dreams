import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
export async function middleware(req: NextRequest) {
  const t = req.cookies.get("wd_session")?.value;
  let role: string | null = null;
  try { if (t) role = (await jwtVerify(t, new TextEncoder().encode(process.env.AUTH_SECRET))).payload.role as string; } catch {}
  const p = req.nextUrl.pathname;
  const deny = () => NextResponse.redirect(new URL("/login", req.url));
  if (p.startsWith("/dashboard") && !role) return deny();
  if (p.startsWith("/admin") && role !== "ADMIN") return deny();
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
