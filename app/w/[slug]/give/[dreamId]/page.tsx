import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import GiveForm from "@/components/GiveForm";
export const dynamic = "force-dynamic";
export default async function Give({ params }: { params: { slug: string; dreamId: string } }) {
  const dream = await db.dream.findFirst({ where: { id: params.dreamId, status: "ACTIVE", wedding: { slug: params.slug, isPublished: true, owner: { status: "ACTIVE" } } }, include: { wedding: true } });
  if (!dream) notFound();
  return (
    <main className="mx-auto max-w-lg px-6 py-10">
      <Link href={`/w/${params.slug}`} className="text-sm text-stone underline">Back to {dream.wedding.brideName} &amp; {dream.wedding.groomName}</Link>
      <h1 className="mt-4 text-4xl">Help make this happen</h1>
      <p className="mt-2 text-xl text-gold-deep">{dream.title}</p>
      <div className="mt-8"><GiveForm dreamId={dream.id} dreamTitle={dream.title} slug={params.slug} feeBps={Number(process.env.RAZORPAY_FEE_BPS ?? 236)} /></div>
    </main>
  );
}
