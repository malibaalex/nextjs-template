import { NextResponse, type NextRequest } from "next/server"
import { getAccessToken, handleAuthError } from "@/features/auth/auth-http"
import { getCurrentUser } from "@/features/auth/services/user-get-current"

export const runtime = "nodejs"

export const GET = async (request: NextRequest) => {
  try {
    const accessToken = getAccessToken(request)
    if (!accessToken) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication is required",
          },
        },
        { status: 401 },
      )
    }

    const user = await getCurrentUser(accessToken)
    return NextResponse.json({ data: user }, { status: 200 })
  } catch (error) {
    return handleAuthError(error)
  }
}
