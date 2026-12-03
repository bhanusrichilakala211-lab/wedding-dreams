import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
export default async function Admin() {
  if (!(await requireUser("ADMIN"))) redirect("/login");
  return <main className="mx-auto max-w-4xl px-6 py-12"><h1 className="text-4xl">Admin</h1><p className="mt-2 text-stone">Couples, payments and reports arrive in Phase 5.</p></main>;
}
