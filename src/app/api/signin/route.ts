import { NextResponse, type NextRequest } from "next/server"
import { parseJson } from "@/core/base/base-validator"
import {
  enforceAuthLimit,
  handleAuthError,
  hasTrustedOrigin,
  rateLimitResponse,
} from "@/features/auth/auth-http"
import { userSchemas } from "@/features/auth/auth-schema"
import { signIn } from "@/features/auth/services/index"
import { setAuthCookies } from "@/features/auth/primitives/auth-cookie"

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

    const ipLimit = enforceAuthLimit(request, "signin")
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds)

    const input = await parseJson(request, userSchemas.signin)
    const identityLimit = enforceAuthLimit(request, "signin", input.email)
    if (!identityLimit.allowed)
      return rateLimitResponse(identityLimit.retryAfterSeconds)

    const { user, tokens } = await signIn(input)
    const response = NextResponse.json({ data: user }, { status: 200 })
    setAuthCookies(response, tokens)
    return response
  } catch (error) {
    return handleAuthError(error)
  }
}
