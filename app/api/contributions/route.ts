import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/ratelimit";
import { toPaise, feeFor } from "@/lib/money";
import { createOrder, razorpayConfigured, isTestMode } from "@/lib/razorpay";
const clean = (s: string) => s.replace(/<[^>]*>/g, "").trim();
const schema = z.object({
  dreamId: z.string().min(1), guestName: z.string().min(1).max(80).transform(clean),
  guestEmail: z.string().trim().toLowerCase().email(),
  guestPhone: z.string().trim().regex(/^\+?[0-9 ]{8,15}$/, "Enter a valid phone number").optional().or(z.literal("")).transform(v => v || null),
  amountRupees: z.coerce.number().min(1, "Enter an amount of at least ₹1").max(500000, "Maximum per payment is ₹5,00,000"),
  message: z.string().max(300).optional().transform(v => (v ? clean(v) : null)),
  showPublicly: z.boolean().default(false), isAnonymous: z.boolean().default(false),
}).strict();
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`contrib:${ip}`, 10, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  if (!razorpayConfigured()) return NextResponse.json({ error: "Payments are not set up yet." }, { status: 503 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const d = parsed.data;
  const dream = await db.dream.findUnique({ where: { id: d.dreamId }, include: { wedding: { include: { owner: true } } } });
  if (!dream || dream.status !== "ACTIVE" || !dream.wedding.isPublished || dream.wedding.owner.status !== "ACTIVE")
    return NextResponse.json({ error: "This dream isn't accepting contributions." }, { status: 404 });
  const linked = dream.wedding.payoutStatus === "ACTIVE" && dream.wedding.razorpayAccountId;
  if (!linked && !(isTestMode() && process.env.ALLOW_UNLINKED_TEST_PAYMENTS === "true"))
    return NextResponse.json({ error: "This couple hasn't finished setting up their payout account yet." }, { status: 409 });
  const amount = toPaise(d.amountRupees), fee = feeFor(amount);
  const c = await db.contribution.create({ data: { dreamId: dream.id, weddingId: dream.weddingId, guestName: d.guestName, guestEmail: d.guestEmail, guestPhone: d.guestPhone, message: d.message, amount, showPublicly: d.showPublicly && !d.isAnonymous, isAnonymous: d.isAnonymous, status: "PENDING" } });
  try {
    const order = await createOrder({ amount, currency: "INR", receipt: c.id.slice(0, 40), notes: { contributionId: c.id },
      ...(linked && { transfers: [{ account: dream.wedding.razorpayAccountId, amount: amount - fee, currency: "INR", notes: { contributionId: c.id } }] }) });
    await db.payment.create({ data: { contributionId: c.id, razorpayOrderId: order.id, feeAmount: fee } });
    return NextResponse.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount, receiptToken: c.receiptToken, name: d.guestName, email: d.guestEmail });
  } catch (e) {
    await db.contribution.update({ where: { id: c.id }, data: { status: "FAILED" } });
    return NextResponse.json({ error: "Couldn't start the payment. Please try again." }, { status: 502 });
  }
}
