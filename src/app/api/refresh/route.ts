import { NextResponse, type NextRequest } from "next/server"
import {
  enforceAuthLimit,
  handleAuthError,
  hasTrustedOrigin,
  rateLimitResponse,
} from "@/features/auth/auth-http"
import {
  REFRESH_COOKIE,
  setAuthCookies,
} from "@/features/auth/primitives/auth-cookie"
import { refreshSession } from "@/features/auth/services/index"

export const runtime = "nodejs"

export const POST = async (request: NextRequest) => {
  try {
    if (!hasTrustedOrigin(request)) {
      return NextResponse.json(
        {
          error: {
            code: "FORBIDDEN",
            message: "Request origin is not allowed",
          },
        },
        { status: 403 },
      )
    }

    const limit = enforceAuthLimit(request, "refresh")
    if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds)

    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
    if (!refreshToken) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_REFRESH",
            message: "Refresh token is missing",
          },
        },
        { status: 401 },
      )
    }

    const { user, tokens } = await refreshSession(refreshToken)
    const response = NextResponse.json({ data: user }, { status: 200 })
    setAuthCookies(response, tokens)
    return response
  } catch (error) {
    return handleAuthError(error)
  }
}
