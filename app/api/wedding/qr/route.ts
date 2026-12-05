import QRCode from "qrcode";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser("COUPLE");

  if (!user) return new Response("Unauthorized", { status: 401 });

  const w = await db.wedding.findUnique({
    where: { ownerId: user.id }
  });

  if (!w) return new Response("Not found", { status: 404 });

  const png = await QRCode.toBuffer(
    `${process.env.APP_URL ?? "http://localhost:3000"}/w/${w.slug}`,
    {
      width: 900,
      margin: 2,
      color: {
        dark: "#3A2B33",
        light: "#FBF7F0"
      }
    }
  );

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${w.slug}-qr.png"`,
      "Cache-Control": "private, no-store"
    }
  });
}