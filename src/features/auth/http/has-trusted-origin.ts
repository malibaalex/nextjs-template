import "server-only"

import type { NextRequest } from "next/server"
import { env } from "@/core/utils/utils-env-server"

export const hasTrustedOrigin = (request: NextRequest): boolean => {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(env.APP_ORIGIN).origin
  } catch {
    return false
  }
}
