import "server-only"

import type { NextRequest } from "next/server"
import { getAccessToken } from "../http"
import { AuthError, getCurrentUser, PublicUser } from "../services"

export const authenticatedUser = async (
  request: NextRequest,
): Promise<PublicUser> => {
  const token = getAccessToken(request)
  if (!token) throw new AuthError("INVALID_CREDENTIALS", 401)

  return getCurrentUser(token)
}
