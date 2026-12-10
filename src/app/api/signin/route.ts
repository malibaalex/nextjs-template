import { NextResponse, type NextRequest } from "next/server"
import { errorResponse, HTTP_STATUS } from "@/core/base/base-error"
import { parseJson } from "@/core/base/base-validator"
import { AUTH_ERRORS } from "@/features/auth/auth-constants"
import { userSchemas } from "@/features/auth/auth-schema"
import {
  enforceAuthLimit,
  handleAuthError,
  hasTrustedOrigin,
  rateLimitResponse,
} from "@/features/auth/http/index"
import { setAuthCookies } from "@/features/auth/primitives/auth-cookie"
import { signIn } from "@/features/auth/services/index"

export const runtime = "nodejs"

export const POST = async (request: NextRequest) => {
  try {
    if (!hasTrustedOrigin(request)) {
      return errorResponse(AUTH_ERRORS.FORBIDDEN)
    }

    const ipLimit = enforceAuthLimit(request, "signin")
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds)

    const input = await parseJson(request, userSchemas.signin)
    const identityLimit = enforceAuthLimit(request, "signin", input.email)
    if (!identityLimit.allowed)
      return rateLimitResponse(identityLimit.retryAfterSeconds)

    const { user, tokens } = await signIn(input)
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
