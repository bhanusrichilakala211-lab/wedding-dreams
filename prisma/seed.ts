import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL!, pw = process.env.ADMIN_PASSWORD!;
  if (!email || !pw || pw.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars)");
  await db.user.upsert({ where: { email }, update: {}, create: { email, passwordHash: await bcrypt.hash(pw, 12), role: "ADMIN" } });
  console.log("Admin ready:", email);
}
main().finally(() => db.$disconnect());
