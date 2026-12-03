import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { inr } from "@/lib/money";
import { paidTotals, withProgress } from "@/lib/dreams";
import ProfileForm from "@/components/ProfileForm";
import DreamManager from "@/components/DreamManager";
import LogoutButton from "@/components/LogoutButton";
export const dynamic = "force-dynamic";
export default async function Dashboard() {
  const user = await requireUser("COUPLE");
  if (!user) redirect("/login");
  const w = await db.wedding.findUnique({ where: { ownerId: user.id }, include: { dreams: { orderBy: { sortOrder: "asc" } } } });
  if (!w) redirect("/login");
  const totals = await paidTotals(w.dreams.map(d => d.id));
  const dreams = w.dreams.map(d => withProgress(d, totals));
  const [paid, pending, recent] = await Promise.all([
    db.contribution.aggregate({ where: { weddingId: w.id, status: "PAID" }, _sum: { amount: true }, _count: true }),
    db.contribution.count({ where: { weddingId: w.id, status: "PENDING" } }),
    db.contribution.findMany({ where: { weddingId: w.id, status: "PAID" }, orderBy: { createdAt: "desc" }, take: 8, include: { dream: true } }),
  ]);
  const stats: [string, string][] = [["Received", inr(paid._sum.amount ?? 0)], ["Contributions", String(paid._count)], ["Active dreams", String(dreams.filter(d => d.status === "ACTIVE").length)], ["Completed", String(dreams.filter(d => d.status === "COMPLETED").length)], ["Awaiting payment", String(pending)]];
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-4xl">{w.brideName} &amp; {w.groomName}</h1><LogoutButton /></header>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">{stats.map(([k, v]) => <div key={k} className="rounded-2xl bg-blush/40 p-4"><p className="font-display text-3xl">{v}</p><p className="text-sm text-stone">{k}</p></div>)}</div>
      {w.payoutStatus !== "ACTIVE" && <p className="rounded-2xl bg-white/70 p-4 text-sm ring-1 ring-gold/40">Guests can contribute once your payout account is verified. Until then your page can be previewed but payments stay closed.</p>}
      <ProfileForm origin={process.env.APP_URL ?? "http://localhost:3000"} w={{ brideName: w.brideName, groomName: w.groomName, weddingDate: w.weddingDate.toISOString().slice(0, 10), location: w.location ?? "", welcomeMessage: w.welcomeMessage ?? "", slug: w.slug, coverImageUrl: w.coverImageUrl ?? "", profileImageUrl: w.profileImageUrl ?? "", isPublished: w.isPublished }} />
      <DreamManager dreams={dreams.map(d => ({ id: d.id, title: d.title, description: d.description ?? "", imageUrl: d.imageUrl ?? "", targetRupees: d.targetAmount / 100, offlineRupees: d.offlineCollectedAmount / 100, collectedRupees: d.collected / 100, percent: d.percent, status: d.status }))} />
      <section><h2 className="text-2xl">Recent contributions</h2>
        {recent.length === 0 ? <p className="mt-3 text-stone">Verified contributions will appear here with the guest's name, message and dream.</p> :
          <ul className="mt-4 divide-y divide-gold/20 rounded-3xl bg-white/70 ring-1 ring-gold/30">{recent.map(c => <li key={c.id} className="flex flex-wrap justify-between gap-2 p-4"><span><b>{c.guestName}</b> → {c.dream.title}{c.message && <em className="block text-sm text-stone">“{c.message}”</em>}</span><span className="font-display text-xl">{inr(c.amount)}</span></li>)}</ul>}
      </section>
    </main>
  );
}
