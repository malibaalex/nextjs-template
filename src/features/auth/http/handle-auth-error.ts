import "server-only"

import { NextResponse } from "next/server"
import { ValidationError } from "@/core/base/base-validator"
import logger from "@/core/utils/utils-logger"
import { AuthError } from "../services"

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
