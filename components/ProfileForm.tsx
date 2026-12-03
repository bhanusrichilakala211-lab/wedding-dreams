"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type W = { brideName: string; groomName: string; weddingDate: string; location: string; welcomeMessage: string; slug: string; coverImageUrl: string; profileImageUrl: string; isPublished: boolean };
export default function ProfileForm({ w, origin }: { w: W; origin: string }) {
  const r = useRouter(); const [f, setF] = useState(w); const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: keyof W) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  async function save(publish?: boolean) {
    setBusy(true); setErr(""); setMsg("");
    const body = { ...f, isPublished: publish ?? f.isPublished };
    const res = await fetch("/api/wedding", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json(); setBusy(false);
    if (!res.ok) return setErr(d.error); setF(body); setMsg(publish === undefined ? "Saved." : publish ? "Your page is live." : "Your page is now hidden."); r.refresh();
  }
  const link = `${origin}/w/${f.slug}`;
  return (
    <section className="rounded-3xl bg-white/70 p-6 ring-1 ring-gold/30">
      <h2 className="text-2xl">Wedding page</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input className="field" value={f.brideName} onChange={set("brideName")} aria-label="Bride's name" />
        <input className="field" value={f.groomName} onChange={set("groomName")} aria-label="Groom's name" />
        <input className="field" type="date" value={f.weddingDate} onChange={set("weddingDate")} aria-label="Wedding date" />
        <input className="field" value={f.location} onChange={set("location")} placeholder="Wedding location" aria-label="Location" />
        <input className="field" value={f.coverImageUrl} onChange={set("coverImageUrl")} placeholder="Cover image URL (https://…)" aria-label="Cover image URL" />
        <input className="field" value={f.profileImageUrl} onChange={set("profileImageUrl")} placeholder="Profile picture URL (https://…)" aria-label="Profile picture URL" />
        <textarea className="field sm:col-span-2" rows={3} value={f.welcomeMessage} onChange={set("welcomeMessage")} placeholder="A welcome message for your guests" aria-label="Welcome message" />
        <label className="text-sm text-stone sm:col-span-2">Your link: {origin}/w/<input className="field mt-1" value={f.slug} onChange={set("slug")} /></label>
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}{msg && <p className="mt-3 text-sm text-gold-deep">{msg}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button disabled={busy} onClick={() => save()} className="btn-gold">Save changes</button>
        <button disabled={busy} onClick={() => save(!f.isPublished)} className="btn-quiet">{f.isPublished ? "Unpublish page" : "Publish page"}</button>
        <a className="btn-quiet" href={`/w/${f.slug}`} target="_blank">{f.isPublished ? "View page" : "Preview page"}</a>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-gold/30 pt-6">
        <img src={`/api/wedding/qr?v=${f.slug}`} alt="QR code for your wedding page" width={150} height={150} className="rounded-xl" />
        <div className="space-y-3">
          <p className="max-w-xs text-sm text-stone">Print this on your invitations. Guests who scan it land on your dream list.</p>
          <a className="btn-gold" href="/api/wedding/qr" download>Download QR (PNG)</a>
          <button className="btn-quiet ml-2" onClick={() => navigator.clipboard.writeText(link).then(() => setMsg("Link copied."))}>Copy link</button>
        </div>
      </div>
    </section>
  );
}
