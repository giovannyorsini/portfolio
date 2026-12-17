export type Limiter = (key: string, now?: number) => { ok: true } | { ok: false; retryAfter: number };
const MAX_KEYS = 5_000;
// In-memory, so on serverless it only slows bursts that hit the same instance.
export function createLimiter(limit: number, windowMs: number): Limiter {
  const hits = new Map<string, { start: number; count: number }>();
  return (key, now = Date.now()) => {
    if (hits.size > MAX_KEYS) {
      for (const [k, entry] of hits) if (now - entry.start >= windowMs) hits.delete(k);
      if (hits.size > MAX_KEYS) hits.clear();
    }
    const entry = hits.get(key);
    if (!entry || now - entry.start >= windowMs) {
      hits.set(key, { start: now, count: 1 });
      return { ok: true };
    }
    if (entry.count >= limit)
      return { ok: false, retryAfter: Math.ceil((entry.start + windowMs - now) / 1000) };
    entry.count += 1;
    return { ok: true };
  };
}
