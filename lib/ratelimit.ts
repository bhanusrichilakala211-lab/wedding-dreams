// In-memory limiter for v1 on a single instance. Swap for Redis/Upstash when scaling horizontally.
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  recent.push(now); hits.set(key, recent);
  return recent.length <= max;
}
