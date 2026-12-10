import "server-only"

import type { NextRequest } from "next/server"
import { checkRateLimit } from "@/core/base/base-rate-limit"
import {
  AUTH_RATE_LIMIT_KEYS,
  type AuthRateLimitKey,
} from "@/features/auth/auth-constants"
import { getClientIp } from "./get-client-ip"

export const enforceAuthLimit = (
  request: NextRequest,
  endpoint: AuthRateLimitKey,
  identity?: string,
) => {
  const ip = getClientIp(request)
  const policy =
    endpoint === AUTH_RATE_LIMIT_KEYS.REFRESH
      ? { limit: 20, windowMs: 5 * 60_000 }
      : { limit: 5, windowMs: 15 * 60_000 }

  const bucketKey = identity
    ? `${endpoint}:identity:${identity}`
    : `${endpoint}:ip:${ip}`

  return checkRateLimit(bucketKey, policy.limit, policy.windowMs)
}
