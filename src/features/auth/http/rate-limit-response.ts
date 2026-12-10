import "server-only"

import { NextResponse } from "next/server"

export const rateLimitResponse = (retryAfterSeconds: number) =>
  NextResponse.json(
    { error: { code: "TOO_MANY_REQUESTS", message: "Too many requests" } },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  )
