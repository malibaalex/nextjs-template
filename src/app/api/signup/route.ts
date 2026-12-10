import { NextResponse, type NextRequest } from "next/server"
import { HTTP_STATUS } from "@/core/base/base-error"
import { parseJson } from "@/core/base/base-validator"
import { userSchemas } from "@/features/auth/auth-schema"
import {
  enforceAuthLimit,
  handleAuthError,
  rateLimitResponse,
} from "@/features/auth/http/index"
import { setAuthCookies } from "@/features/auth/primitives/auth-cookie"
import { signUp } from "@/features/auth/services/index"

export const runtime = "nodejs"

export const POST = async (request: NextRequest) => {
  try {
    const ipLimit = enforceAuthLimit(request, "signup")
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds)

    const input = await parseJson(request, userSchemas.create)
    const identityLimit = enforceAuthLimit(request, "signup", input.email)
    if (!identityLimit.allowed)
      return rateLimitResponse(identityLimit.retryAfterSeconds)

    const { user, tokens } = await signUp(input)
    const response = NextResponse.json(
      { data: user },
      { status: HTTP_STATUS.CREATED },
    )
    setAuthCookies(response, tokens)
    return response
  } catch (error) {
    return handleAuthError(error)
  }
}
