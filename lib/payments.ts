import { randomBytes } from "crypto";
import { db } from "./db";
/** Idempotent: safe to call from both the browser verify step and the webhook. */
export async function markPaid(orderId: string, paymentId: string, method?: string) {
  return db.$transaction(async tx => {
    const p = await tx.payment.findUnique({ where: { razorpayOrderId: orderId }, include: { contribution: { include: { dream: true } } } });
    if (!p) return null;
    if (p.contribution.status === "PAID") return p.contribution;
    await tx.payment.update({ where: { id: p.id }, data: { razorpayPaymentId: paymentId, method, status: "captured" } });
    const c = await tx.contribution.update({ where: { id: p.contributionId }, data: { status: "PAID", receiptNumber: `WD-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}` } });
    const agg = await tx.contribution.aggregate({ where: { dreamId: p.contribution.dreamId, status: "PAID" }, _sum: { amount: true } });
    const total = p.contribution.dream.offlineCollectedAmount + (agg._sum.amount ?? 0);
    if (p.contribution.dream.status === "ACTIVE" && total >= p.contribution.dream.targetAmount)
      await tx.dream.update({ where: { id: p.contribution.dreamId }, data: { status: "COMPLETED" } });
    return c;
  });
}
export async function markFailed(orderId: string, reason?: string) {
  const p = await db.payment.findUnique({ where: { razorpayOrderId: orderId }, include: { contribution: true } });
  if (!p || p.contribution.status === "PAID") return; // never downgrade a verified payment
  await db.$transaction([
    db.payment.update({ where: { id: p.id }, data: { status: "failed", failureReason: reason?.slice(0, 200) } }),
    db.contribution.update({ where: { id: p.contributionId }, data: { status: "FAILED" } }),
  ]);
}
