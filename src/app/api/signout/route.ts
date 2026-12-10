import { NextResponse, type NextRequest } from "next/server"
import {
  clearAuthCookies,
  REFRESH_COOKIE,
} from "@/features/auth/primitives/auth-cookie"
import { signOut } from "@/features/auth/services/index"
import { handleAuthError, hasTrustedOrigin } from "@/features/auth/auth-http"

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

    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
    await signOut(refreshToken)
    const response = NextResponse.json(
      { message: "signed out" },
      { status: 200 },
    )
    clearAuthCookies(response)
    return response
  } catch (error) {
    const response = handleAuthError(error)
    clearAuthCookies(response)
    return response
  }
}
