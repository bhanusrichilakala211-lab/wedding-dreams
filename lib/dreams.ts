import { db } from "./db";
export async function paidTotals(dreamIds: string[]) {
  const g = await db.contribution.groupBy({ by: ["dreamId"], where: { dreamId: { in: dreamIds }, status: "PAID" }, _sum: { amount: true }, _count: true });
  return Object.fromEntries(g.map(x => [x.dreamId, { sum: x._sum.amount ?? 0, count: x._count }]));
}
export const withProgress = <T extends { id: string; targetAmount: number; offlineCollectedAmount: number }>(d: T, t: Record<string, { sum: number; count: number }>) => {
  const collected = d.offlineCollectedAmount + (t[d.id]?.sum ?? 0);
  return { ...d, collected, remaining: Math.max(0, d.targetAmount - collected), percent: Math.min(100, Math.round((collected / d.targetAmount) * 100)), supporters: t[d.id]?.count ?? 0 };
};
