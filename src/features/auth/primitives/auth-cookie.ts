import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"
import type { NextRequest, NextResponse } from "next/server"
import { env } from "@/core/utils/utils-env-server"
import type { IssuedTokens } from "./auth-token"

export const ACCESS_COOKIE = "access_token"
export const REFRESH_COOKIE = "refresh_token"

const common = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
}

const signValue = (value: string): string => {
  const signature = createHmac("sha256", env.COOKIE_SECRET)
    .update(value, "utf8")
    .digest("base64url")
  return `${value}.${signature}`
}

const unsignValue = (signedValue: string): string | null => {
  const lastDotIndex = signedValue.lastIndexOf(".")
  if (lastDotIndex === -1) return null

  const value = signedValue.slice(0, lastDotIndex)
  const signature = signedValue.slice(lastDotIndex + 1)

  const expectedSignature = createHmac("sha256", env.COOKIE_SECRET)
    .update(value, "utf8")
    .digest("base64url")

  const sigBuffer = Buffer.from(signature, "utf8")
  const expectedBuffer = Buffer.from(expectedSignature, "utf8")

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return null
  }

  return value
}

export const setAuthCookies = (
  response: NextResponse,
  tokens: IssuedTokens,
) => {
  response.cookies.set(ACCESS_COOKIE, signValue(tokens.accessToken), {
    ...common,
    maxAge: env.JWT_ACCESS_SECRET_KEY_EXPIRES_IN,
  })
  response.cookies.set(REFRESH_COOKIE, signValue(tokens.refreshToken), {
    ...common,
    maxAge: env.JWT_REFRESH_SECRET_KEY_EXPIRES_IN,
    expires: tokens.refreshExpiresAt,
  })
}

export const getAuthCookies = (request: NextRequest) => {
  const rawAccess = request.cookies.get(ACCESS_COOKIE)?.value
  const rawRefresh = request.cookies.get(REFRESH_COOKIE)?.value

  return {
    accessToken: rawAccess ? unsignValue(rawAccess) : null,
    refreshToken: rawRefresh ? unsignValue(rawRefresh) : null,
  }
}

export const clearAuthCookies = (response: NextResponse) => {
  response.cookies.set(ACCESS_COOKIE, "", {
    ...common,
    maxAge: 0,
    expires: new Date(0),
  })
  response.cookies.set(REFRESH_COOKIE, "", {
    ...common,
    maxAge: 0,
    expires: new Date(0),
  })
}
