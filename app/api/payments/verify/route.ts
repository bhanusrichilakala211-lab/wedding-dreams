import { NextResponse } from "next/server";
import { markPaid } from "@/lib/payments";
import { verifyCheckoutSignature } from "@/lib/razorpay";
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b?.razorpay_order_id || !b?.razorpay_payment_id || !b?.razorpay_signature) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (!verifyCheckoutSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature)) return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  const c = await markPaid(b.razorpay_order_id, b.razorpay_payment_id);
  return c ? NextResponse.json({ ok: true, receiptToken: c.receiptToken }) : NextResponse.json({ error: "Unknown payment." }, { status: 404 });
}
