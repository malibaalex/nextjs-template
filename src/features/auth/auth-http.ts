import "server-only"

import { NextResponse, type NextRequest } from "next/server"
import { ValidationError } from "@/core/base/base-validator"
import { checkRateLimit } from "@/core/base/base-rate-limit"
import logger from "@/core/utils/utils-logger"
import { env } from "@/core/utils/utils-env-server"
import { AuthError } from "./services"

export const getClientIp = (request: NextRequest): string => {
  // Only trust these headers when your ingress/reverse proxy overwrites client-supplied values.
  const forwarded = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  return forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown"
}

export const enforceAuthLimit = (
  request: NextRequest,
  endpoint: "signup" | "signin" | "refresh",
  identity?: string,
) => {
  const ip = getClientIp(request)
  const policy =
    endpoint === "refresh"
      ? { limit: 20, windowMs: 5 * 60_000 }
      : { limit: 5, windowMs: 15 * 60_000 }

  const bucketKey = identity
    ? `${endpoint}:identity:${identity}`
    : `${endpoint}:ip:${ip}`

  return checkRateLimit(bucketKey, policy.limit, policy.windowMs)
}

export const rateLimitResponse = (retryAfterSeconds: number) =>
  NextResponse.json(
    { error: { code: "TOO_MANY_REQUESTS", message: "Too many requests" } },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  )

export const hasTrustedOrigin = (request: NextRequest): boolean => {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(env.APP_ORIGIN).origin
  } catch {
    return false
  }
}

export const getAccessToken = (request: NextRequest): string | null => {
  const authorization = request.headers.get("authorization")
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)
  if (bearer) return bearer[1].trim() || null
  return request.cookies.get("access_token")?.value ?? null
}

const authErrorMessages: Record<AuthError["code"], string> = {
  EMAIL_TAKEN: "An account with this email already exists",
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCOUNT_DISABLED: "This account is not active",
  INVALID_REFRESH: "Refresh token is invalid or expired",
}

export const handleAuthError = (error: unknown) => {
  if (error instanceof ValidationError) {
    return NextResponse.json(
      {
        error: {
          code: "BAD_REQUEST",
          message: error.message,
          issues: error.issues,
        },
      },
      { status: 400 },
    )
  }

  if (error instanceof AuthError) {
    return NextResponse.json(
      { error: { code: error.code, message: authErrorMessages[error.code] } },
      { status: error.status },
    )
  }

  logger.error({ err: error }, "Unhandled authentication route error")
  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      },
    },
    { status: 500 },
  )
}
