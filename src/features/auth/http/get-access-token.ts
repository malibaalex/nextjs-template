import "server-only"

import type { NextRequest } from "next/server"

export const getAccessToken = (request: NextRequest): string | null => {
  const authorization = request.headers.get("authorization")
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)
  if (bearer) return bearer[1].trim() || null
  return request.cookies.get("access_token")?.value ?? null
}
