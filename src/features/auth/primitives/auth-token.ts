import "server-only"

import { createHash, randomUUID } from "node:crypto"
import { SignJWT, jwtVerify } from "jose"
import { env } from "@/core/utils/utils-env-server"

const ISSUER = "auth-foundation-template"
const AUDIENCE = "auth-foundation-client"

const accessKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET_KEY)
const refreshKey = new TextEncoder().encode(env.JWT_REFRESH_SECRET_KEY)

export type IssuedTokens = {
  accessToken: string
  refreshToken: string
  refreshExpiresAt: Date
}

export const issueTokens = async (userId: string): Promise<IssuedTokens> => {
  const now = Math.floor(Date.now() / 1000)
  const refreshExpiresAt = new Date(
    (now + env.JWT_REFRESH_SECRET_KEY_EXPIRES_IN) * 1000,
  )

  const [accessToken, refreshToken] = await Promise.all([
    new SignJWT({ typ: "access" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(userId)
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt(now)
      .setExpirationTime(now + env.JWT_ACCESS_SECRET_KEY_EXPIRES_IN)
      .sign(accessKey),
    new SignJWT({ typ: "refresh" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(userId)
      .setJti(randomUUID())
      .setIssuer(ISSUER)
      .setAudience(AUDIENCE)
      .setIssuedAt(now)
      .setExpirationTime(now + env.JWT_REFRESH_SECRET_KEY_EXPIRES_IN)
      .sign(refreshKey),
  ])

  return { accessToken, refreshToken, refreshExpiresAt }
}

export const hashRefreshToken = (token: string): string =>
  createHash("sha256").update(token, "utf8").digest("hex")

const verify = async (token: string, type: "access" | "refresh") => {
  try {
    const key = type === "access" ? accessKey : refreshKey
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    })
    if (payload.typ !== type || typeof payload.sub !== "string") return null
    if (type === "refresh" && typeof payload.jti !== "string") return null
    return { userId: payload.sub }
  } catch {
    return null
  }
}

export const verifyAccessToken = (token: string) => verify(token, "access")
export const verifyRefreshToken = (token: string) => verify(token, "refresh")
