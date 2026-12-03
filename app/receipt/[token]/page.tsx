import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { inr } from "@/lib/money";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };
export default async function Receipt({ params }: { params: { token: string } }) {
  const c = await db.contribution.findUnique({ where: { receiptToken: params.token }, include: { dream: true, wedding: true, payments: true } });
  if (!c) notFound();
  const paid = c.status === "PAID", failed = c.status === "FAILED" || c.status === "CANCELLED";
  return (
    <main className="mx-auto max-w-lg px-6 py-14 text-center">
      {!paid && !failed && <meta httpEquiv="refresh" content="5" />}
      <h1 className="text-4xl">{paid ? "Thank you, " + c.guestName.split(" ")[0] : failed ? "Payment didn't go through" : "Confirming your payment…"}</h1>
      <p className="mt-3 text-stone">{paid ? `Your contribution to “${c.dream.title}” is confirmed.` : failed ? "No money was taken for this attempt. You can try again." : "This page refreshes automatically once your bank confirms."}</p>
      {paid && <dl className="mt-8 space-y-2 rounded-3xl bg-white/80 p-6 text-left ring-1 ring-gold/30">
        <div className="flex justify-between"><dt>Receipt no.</dt><dd>{c.receiptNumber}</dd></div>
        <div className="flex justify-between"><dt>Amount</dt><dd className="font-display text-2xl">{inr(c.amount)}</dd></div>
        <div className="flex justify-between"><dt>For</dt><dd>{c.wedding.brideName} &amp; {c.wedding.groomName}</dd></div>
        <div className="flex justify-between"><dt>Payment ID</dt><dd className="text-sm">{c.payments[0]?.razorpayPaymentId}</dd></div>
        <div className="flex justify-between"><dt>Date</dt><dd>{c.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}</dd></div></dl>}
      <Link href={`/w/${c.wedding.slug}`} className="btn-gold mt-8">{paid ? "Support another dream" : "Back to the dream list"}</Link>
    </main>
  );
}
