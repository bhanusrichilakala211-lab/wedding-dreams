"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export type DreamRow = { id: string; title: string; description: string; imageUrl: string; targetRupees: number; offlineRupees: number; collectedRupees: number; percent: number; status: string };
const blank = { title: "", description: "", imageUrl: "", targetRupees: "", offlineRupees: "0" };
export default function DreamManager({ dreams }: { dreams: DreamRow[] }) {
  const r = useRouter(); const [f, setF] = useState<Record<string, string>>(blank); const [editing, setEditing] = useState<string | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  async function call(url: string, method: string, body?: object) {
    setBusy(true); setErr("");
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const d = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) { setErr(d.error ?? "Something went wrong."); return false; } r.refresh(); return true;
  }
  const payload = (extra = {}) => ({ title: f.title, description: f.description, imageUrl: f.imageUrl, targetRupees: f.targetRupees, offlineRupees: f.offlineRupees || 0, ...extra });
  async function submit(e: React.FormEvent) { e.preventDefault(); if (await call(editing ? `/api/dreams/${editing}` : "/api/dreams", editing ? "PATCH" : "POST", payload())) { setF(blank); setEditing(null); } }
  const patchStatus = (d: DreamRow, status: string) => call(`/api/dreams/${d.id}`, "PATCH", { title: d.title, description: d.description, imageUrl: d.imageUrl, targetRupees: d.targetRupees, offlineRupees: d.offlineRupees, status });
  return (
    <section>
      <h2 className="text-2xl">Your dreams</h2>
      <form onSubmit={submit} className="mt-4 grid gap-3 rounded-3xl bg-white/70 p-6 ring-1 ring-gold/30 sm:grid-cols-2">
        <input required className="field" placeholder="Dream title, e.g. Our first home" value={f.title} onChange={set("title")} aria-label="Dream title" />
        <input required type="number" min={100} className="field" placeholder="Target amount (₹)" value={f.targetRupees} onChange={set("targetRupees")} aria-label="Target amount in rupees" />
        <input className="field" placeholder="Image URL (https://…)" value={f.imageUrl} onChange={set("imageUrl")} aria-label="Image URL" />
        <input type="number" min={0} className="field" placeholder="Already collected offline (₹)" value={f.offlineRupees} onChange={set("offlineRupees")} aria-label="Collected offline in rupees" />
        <textarea className="field sm:col-span-2" rows={2} placeholder="Tell guests why this dream matters" value={f.description} onChange={set("description")} aria-label="Description" />
        {err && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{err}</p>}
        <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="btn-gold">{editing ? "Save dream" : "Add dream"}</button>{editing && <button type="button" className="btn-quiet" onClick={() => { setEditing(null); setF(blank); }}>Cancel</button>}</div>
      </form>
      {dreams.length === 0 && <p className="mt-6 text-stone">No dreams yet. Add your first one above and it will appear on your wedding page once you publish.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {dreams.map(d => (
          <article key={d.id} className="overflow-hidden rounded-3xl bg-white/80 ring-1 ring-gold/30">
            {d.imageUrl && <img src={d.imageUrl} alt="" className="h-40 w-full object-cover" />}
            <div className="p-5">
              <div className="flex items-start justify-between gap-3"><h3 className="text-2xl">{d.title}</h3><span className="rounded-full bg-blush px-3 py-1 text-xs">{d.status.toLowerCase()}</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-blush/60"><div className="h-full bg-gold transition-all duration-700" style={{ width: `${d.percent}%` }} /></div>
              <p className="mt-2 text-sm text-stone">₹{d.collectedRupees.toLocaleString("en-IN")} of ₹{d.targetRupees.toLocaleString("en-IN")} ({d.percent}%)</p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <button className="btn-quiet !px-4 !py-2" onClick={() => { setEditing(d.id); setF({ title: d.title, description: d.description, imageUrl: d.imageUrl, targetRupees: String(d.targetRupees), offlineRupees: String(d.offlineRupees) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                {d.status === "HIDDEN" || d.status === "CLOSED" || d.status === "COMPLETED" ? <button className="btn-quiet !px-4 !py-2" onClick={() => patchStatus(d, "ACTIVE")}>Reopen</button> : <button className="btn-quiet !px-4 !py-2" onClick={() => patchStatus(d, "HIDDEN")}>Hide</button>}
                {d.status === "ACTIVE" && <><button className="btn-quiet !px-4 !py-2" onClick={() => patchStatus(d, "COMPLETED")}>Mark completed</button><button className="btn-quiet !px-4 !py-2" onClick={() => patchStatus(d, "CLOSED")}>Close</button></>}
                <button className="btn-quiet !px-4 !py-2 text-red-800" onClick={() => confirm(`Delete "${d.title}"?`) && call(`/api/dreams/${d.id}`, "DELETE")}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
