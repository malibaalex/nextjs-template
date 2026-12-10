import { NextResponse, type NextRequest } from "next/server"
import { errorResponse, HTTP_STATUS } from "@/core/base/base-error"
import { AUTH_ERRORS } from "@/features/auth/auth-constants"
import {
  clearAuthCookies,
  REFRESH_COOKIE,
} from "@/features/auth/primitives/auth-cookie"
import { handleAuthError, hasTrustedOrigin } from "@/features/auth/http/index"
import { signOut } from "@/features/auth/services/index"

export const runtime = "nodejs"

export const POST = async (request: NextRequest) => {
  try {
    if (!hasTrustedOrigin(request)) {
      return errorResponse(AUTH_ERRORS.FORBIDDEN)
    }

    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
    await signOut(refreshToken)
    const response = NextResponse.json(
      { message: "signed out" },
      { status: HTTP_STATUS.SUCCESS },
    )
    clearAuthCookies(response)
    return response
  } catch (error) {
    const response = handleAuthError(error)
    clearAuthCookies(response)
    return response
  }
}
