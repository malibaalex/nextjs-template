import "server-only"

// Starter implementation only: process-local limits do not coordinate across instances.
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()
let operations = 0

export type RateLimitResult = {
  allowed: boolean
  retryAfterSeconds: number
}

export const checkRateLimit = (
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult => {
  operations += 1
  if (operations % 128 === 0) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    }
  }

  current.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}
