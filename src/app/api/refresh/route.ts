import { NextResponse, type NextRequest } from "next/server"
import { errorResponse, HTTP_STATUS } from "@/core/base/base-error"
import { AUTH_ERRORS } from "@/features/auth/auth-constants"
import {
  enforceAuthLimit,
  handleAuthError,
  hasTrustedOrigin,
  rateLimitResponse,
} from "@/features/auth/http/index"
import {
  REFRESH_COOKIE,
  setAuthCookies,
} from "@/features/auth/primitives/auth-cookie"
import { refreshSession } from "@/features/auth/services/index"

export const runtime = "nodejs"

export const POST = async (request: NextRequest) => {
  try {
    if (!hasTrustedOrigin(request)) {
      return errorResponse(AUTH_ERRORS.FORBIDDEN)
    }

    const limit = enforceAuthLimit(request, "refresh")
    if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds)

    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
    if (!refreshToken) {
      return errorResponse(AUTH_ERRORS.INVALID_REFRESH)
    }

    const { user, tokens } = await refreshSession(refreshToken)
    const response = NextResponse.json(
      { data: user },
      { status: HTTP_STATUS.SUCCESS },
    )
    setAuthCookies(response, tokens)
    return response
  } catch (error) {
    return handleAuthError(error)
  }
}
