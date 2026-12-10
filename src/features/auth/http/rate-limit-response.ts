import "server-only"
import { errorResponse } from "@/core/base/base-error"
import { AUTH_ERRORS } from "@/features/auth/auth-constants"

export const rateLimitResponse = (retryAfterSeconds: number) =>
  errorResponse(AUTH_ERRORS.TOO_MANY_REQUESTS, {
    headers: { "Retry-After": String(retryAfterSeconds) },
  })
