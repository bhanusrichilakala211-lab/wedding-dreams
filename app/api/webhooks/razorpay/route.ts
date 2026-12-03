import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { markPaid, markFailed } from "@/lib/payments";
import { verifyWebhookSignature } from "@/lib/razorpay";
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  const eventId = req.headers.get("x-razorpay-event-id");
  const evt = JSON.parse(raw);
  if (!eventId) return NextResponse.json({ error: "Missing event id" }, { status: 400 });
  try { await db.webhookEvent.create({ data: { provider: "razorpay", eventId, type: evt.event } }); }
  catch { return NextResponse.json({ ok: true, duplicate: true }); } // unique eventId: already processed
  const p = evt.payload?.payment?.entity;
  if (p?.order_id) {
    if (evt.event === "payment.captured") await markPaid(p.order_id, p.id, p.method);
    else if (evt.event === "payment.failed") await markFailed(p.order_id, p.error_description);
  }
  return NextResponse.json({ ok: true });
}
