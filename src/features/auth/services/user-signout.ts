import "server-only"

import { prisma } from "@/core/base/base-db"
import { hashRefreshToken } from "../primitives/auth-token"

export const signOut = async (rawRefreshToken?: string): Promise<void> => {
  if (!rawRefreshToken) return
  await prisma.refreshToken.deleteMany({
    where: { token: hashRefreshToken(rawRefreshToken) },
  })
}
