import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { inr } from "@/lib/money";
import { paidTotals, withProgress } from "@/lib/dreams";
export const dynamic = "force-dynamic";
export default async function WeddingPage({ params }: { params: { slug: string } }) {
  const w = await db.wedding.findUnique({ where: { slug: params.slug }, include: { owner: true, dreams: { where: { status: { in: ["ACTIVE", "COMPLETED"] } }, orderBy: { sortOrder: "asc" } } } });
  if (!w || w.owner.status !== "ACTIVE") notFound();
  const me = !w.isPublished ? await requireUser("COUPLE") : null;
  if (!w.isPublished && me?.id !== w.ownerId) notFound(); // unpublished pages are visible only to their owner
  const totals = await paidTotals(w.dreams.map(d => d.id));
  const dreams = w.dreams.map(d => withProgress(d, totals));
  const days = Math.ceil((w.weddingDate.getTime() - Date.now()) / 864e5);
  return (
    <main>
      {!w.isPublished && <p className="bg-ink px-4 py-2 text-center text-sm text-ivory">Preview. Only you can see this until you publish.</p>}
      <section className="relative isolate overflow-hidden bg-blush/50 px-6 py-20 text-center">
        {w.coverImageUrl && <img src={w.coverImageUrl} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />}
        {w.profileImageUrl && <img src={w.profileImageUrl} alt={`${w.brideName} and ${w.groomName}`} className="rise mx-auto mb-6 h-32 w-32 rounded-full object-cover ring-4 ring-gold/60" />}
        <h1 className="rise text-5xl md:text-7xl">{w.brideName} <span className="text-gold-deep">&amp;</span> {w.groomName}</h1>
        <p className="rise mt-4 text-lg" style={{ animationDelay: ".15s" }}>{w.weddingDate.toLocaleDateString("en-IN", { dateStyle: "long" })}{w.location && ` · ${w.location}`}{days > 0 && ` · ${days} days to go`}</p>
        {w.welcomeMessage && <p className="rise mx-auto mt-6 max-w-xl whitespace-pre-line text-lg text-ink/80" style={{ animationDelay: ".3s" }}>{w.welcomeMessage}</p>}
      </section>
      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-center text-4xl">The dreams we're building</h2>
        {dreams.length === 0 && <p className="mt-6 text-center text-stone">Our dream list is on its way. Please check back soon.</p>}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {dreams.map(d => (
            <article key={d.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-gold/30">
              {d.imageUrl && <img src={d.imageUrl} alt={d.title} className="h-52 w-full object-cover" />}
              <div className="p-6">
                <h3 className="text-3xl">{d.title}</h3>
                {d.description && <p className="mt-2 text-stone">{d.description}</p>}
                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-blush/60"><div className="h-full rounded-full bg-gold" style={{ width: `${d.percent}%` }} /></div>
                <p className="mt-2 text-sm text-stone">{inr(d.collected)} of {inr(d.targetAmount)} · {d.remaining > 0 ? `${inr(d.remaining)} to go` : "Fully funded"}</p>
                {d.status === "ACTIVE" ? <Link href={`/w/${w.slug}/give/${d.id}`} className="btn-gold mt-5 w-full">Contribute to this dream</Link> : <p className="mt-5 text-center font-display text-xl text-gold-deep">This dream came true. Thank you!</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
