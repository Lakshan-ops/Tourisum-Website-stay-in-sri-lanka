/**
 * A fixed-window counter kept in the memory of one server instance. Each Netlify function instance counts on its own,
 * so this slows a single client sending in a loop; it is not a global quota.
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return function allow(key: string, now = Date.now()): boolean {
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      // Drop expired windows before the map grows past its cap.
      if (hits.size >= maxKeys) for (const [stale, value] of hits) if (value.resetAt <= now || hits.size >= maxKeys) hits.delete(stale);
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}

/** Netlify sets x-nf-client-connection-ip; other hosts put the client first in x-forwarded-for. */
export function clientAddress(headers: Headers): string {
  return headers.get("x-nf-client-connection-ip") || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
