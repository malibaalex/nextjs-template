import "server-only"

import type { NextRequest } from "next/server"

export const getClientIp = (request: NextRequest): string => {
  // Only trust these headers when your ingress/reverse proxy overwrites client-supplied values.
  const forwarded = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  return forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown"
}
