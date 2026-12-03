"use client";
import { useState } from "react";
declare global { interface Window { Razorpay: new (o: object) => { open(): void; on(e: string, cb: (r: { error: { description: string } }) => void): void } } }
export default function GiveForm({ dreamId, dreamTitle, slug, feeBps }: { dreamId: string; dreamTitle: string; slug: string; feeBps: number }) {
  const [amount, setAmount] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const fee = Math.ceil(Number(amount || 0) * feeBps) / 10000;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const fd = new FormData(e.currentTarget), privacy = fd.get("privacy");
    const body = { dreamId, guestName: fd.get("guestName"), guestEmail: fd.get("guestEmail"), guestPhone: fd.get("guestPhone") || "", amountRupees: amount, message: fd.get("message") || "", showPublicly: privacy === "public", isAnonymous: privacy === "anonymous" };
    const res = await fetch("/api/contributions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json();
    if (!res.ok) { setErr(d.error); setBusy(false); return; }
    await new Promise<void>(ok => { if (window.Razorpay) return ok(); const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = () => ok(); document.body.appendChild(s); });
    const rz = new window.Razorpay({
      key: d.keyId, order_id: d.orderId, amount: d.amount, currency: "INR", name: "Wedding Dreams", description: dreamTitle, prefill: { name: d.name, email: d.email },
      handler: async (r: Record<string, string>) => {
        const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
        window.location.href = `/receipt/${d.receiptToken}${v.ok ? "" : "?check=1"}`;
      },
      modal: { ondismiss: () => { setErr("Payment was cancelled. Nothing was charged."); setBusy(false); } },
    });
    rz.on("payment.failed", r => { setErr(r.error.description + " You can try again."); setBusy(false); });
    rz.open();
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <input name="guestName" required maxLength={80} placeholder="Your name" className="field" aria-label="Your name" />
      <input name="guestEmail" type="email" required placeholder="Email (for your receipt)" className="field" aria-label="Email" />
      <input name="guestPhone" type="tel" placeholder="Phone (optional)" className="field" aria-label="Phone" />
      <div><input value={amount} onChange={e => setAmount(e.target.value)} type="number" min={1} max={500000} step="1" required placeholder="Amount (₹)" className="field" aria-label="Amount in rupees" />
        <div className="mt-2 flex flex-wrap gap-2">{[501, 1001, 2501, 5001].map(a => <button type="button" key={a} onClick={() => setAmount(String(a))} className="btn-quiet !px-4 !py-1.5 text-sm">₹{a.toLocaleString("en-IN")}</button>)}</div></div>
      <textarea name="message" maxLength={300} rows={3} placeholder="A message for the couple (optional)" className="field" aria-label="Message" />
      <fieldset className="text-sm text-stone"><legend className="mb-1">Who can see your name on their page?</legend>
        {[["private", "Only the couple (default)"], ["public", "Show my name publicly"], ["anonymous", "Anonymous, even to other guests"]].map(([v, l]) => <label key={v} className="mr-4 inline-flex items-center gap-2"><input type="radio" name="privacy" value={v} defaultChecked={v === "private"} />{l}</label>)}</fieldset>
      {Number(amount) > 0 && <div className="rounded-2xl bg-blush/40 p-4 text-sm"><p>You pay: <b>₹{Number(amount).toLocaleString("en-IN")}</b>, exactly this amount.</p><p className="text-stone">Payment gateway charges (about ₹{fee.toFixed(2)}) are deducted from the couple's payout, not added to your total.</p></div>}
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <button disabled={busy} className="btn-gold w-full disabled:opacity-60">{busy ? "Opening secure payment…" : "Continue to payment"}</button>
      <p className="text-center text-xs text-stone">Payments are processed by Razorpay. We never see your UPI PIN, card or bank details.</p>
    </form>
  );
}
