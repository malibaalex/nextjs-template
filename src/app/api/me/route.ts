import { NextResponse, type NextRequest } from "next/server"
import { errorResponse, HTTP_STATUS } from "@/core/base/base-error"
import { AUTH_ERRORS } from "@/features/auth/auth-constants"
import { getAccessToken, handleAuthError } from "@/features/auth/http/index"
import { getCurrentUser } from "@/features/auth/services/user-get-current"

export const runtime = "nodejs"

export const GET = async (request: NextRequest) => {
  try {
    const accessToken = getAccessToken(request)
    if (!accessToken) {
      return errorResponse(AUTH_ERRORS.UNAUTHORIZED)
    }

    const user = await getCurrentUser(accessToken)
    return NextResponse.json({ data: user }, { status: HTTP_STATUS.SUCCESS })
  } catch (error) {
    return handleAuthError(error)
  }
}
