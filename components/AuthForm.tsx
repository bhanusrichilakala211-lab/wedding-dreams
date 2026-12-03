"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      router.push(data.redirect ?? "/dashboard"); router.refresh();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }
  const reg = mode === "register";
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-2xl">Wedding Dreams</Link>
      <h1 className="mt-6 text-4xl">{reg ? "Start your dream list" : "Welcome back"}</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {reg && <div className="grid grid-cols-2 gap-3">
          <input name="brideName" required placeholder="Bride's name" className="field" aria-label="Bride's name" />
          <input name="groomName" required placeholder="Groom's name" className="field" aria-label="Groom's name" />
        </div>}
        {reg && <label className="block text-sm text-stone">Wedding date<input name="weddingDate" type="date" required className="field mt-1" /></label>}
        <input name="email" type="email" required placeholder="Email" autoComplete="email" className="field" aria-label="Email" />
        <input name="password" type="password" required minLength={reg ? 10 : 1} placeholder={reg ? "Password (10+ characters)" : "Password"} autoComplete={reg ? "new-password" : "current-password"} className="field" aria-label="Password" />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="btn-gold w-full disabled:opacity-60">{busy ? "Please wait…" : reg ? "Create account" : "Log in"}</button>
      </form>
      <p className="mt-6 text-sm text-stone">{reg ? "Already registered? " : "New here? "}
        <Link className="underline" href={reg ? "/login" : "/register"}>{reg ? "Log in" : "Create an account"}</Link></p>
    </main>
  );
}
