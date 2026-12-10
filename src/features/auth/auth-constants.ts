import { HTTP_STATUS, type ErrorDefinition } from "@/core/base/base-error"

export const AUTH_ERRORS = {
  FORBIDDEN: {
    code: "FORBIDDEN",
    message: "Request origin is not allowed",
    status: HTTP_STATUS.FORBIDDEN,
  },
  UNAUTHORIZED: {
    code: "UNAUTHORIZED",
    message: "Authentication is required",
    status: HTTP_STATUS.UNAUTHORIZED,
  },
  INVALID_REFRESH: {
    code: "INVALID_REFRESH",
    message: "Refresh token is missing",
    status: HTTP_STATUS.UNAUTHORIZED,
  },
  EMAIL_TAKEN: {
    code: "EMAIL_TAKEN",
    message: "Email is already registered",
    status: HTTP_STATUS.CONFLICT,
  },
  INVALID_CREDENTIALS: {
    code: "INVALID_CREDENTIALS",
    message: "Invalid email or password",
    status: HTTP_STATUS.UNAUTHORIZED,
  },
  ACCOUNT_DISABLED: {
    code: "ACCOUNT_DISABLED",
    message: "This account has been disabled",
    status: HTTP_STATUS.FORBIDDEN,
  },
  TOO_MANY_REQUESTS: {
    code: "TOO_MANY_REQUESTS",
    message: "Too many requests",
    status: HTTP_STATUS.TOO_MANY_REQUESTS,
  },
} as const satisfies Record<string, ErrorDefinition>

export const AUTH_RATE_LIMIT_KEYS = {
  SIGN_UP: "signup",
  SIGN_IN: "signin",
  REFRESH: "refresh",
} as const

export type AuthErrorKey = keyof typeof AUTH_ERRORS
export type AuthErrorCode = (typeof AUTH_ERRORS)[AuthErrorKey]["code"]
export type AuthRateLimitKey =
  (typeof AUTH_RATE_LIMIT_KEYS)[keyof typeof AUTH_RATE_LIMIT_KEYS]
