import "server-only"

import { prisma } from "@/core/base/base-db"
import {
  hashRefreshToken,
  issueTokens,
  verifyRefreshToken,
} from "../primitives/auth-token"
import { AuthError, publicUserSelect } from "./auth-shared"

export const refreshSession = async (rawRefreshToken: string) => {
  const verified = await verifyRefreshToken(rawRefreshToken)
  if (!verified) throw new AuthError("INVALID_REFRESH", 401)

  const tokenHash = hashRefreshToken(rawRefreshToken)
  const now = new Date()

  const result = await prisma.$transaction(async (tx) => {
    const consumed = await tx.refreshToken.deleteMany({
      where: {
        token: tokenHash,
        userId: verified.userId,
        expiresAt: { gt: now },
      },
    })

    if (consumed.count !== 1) return { kind: "invalid" as const }

    const user = await tx.user.findUnique({
      where: { id: verified.userId },
      select: publicUserSelect,
    })

    if (!user || user.status !== "ACTIVE") return { kind: "disabled" as const }

    const tokens = await issueTokens(user.id)
    await tx.refreshToken.create({
      data: {
        token: hashRefreshToken(tokens.refreshToken),
        userId: user.id,
        expiresAt: tokens.refreshExpiresAt,
      },
    })

    return { kind: "success" as const, user, tokens }
  })

  if (result.kind !== "success") throw new AuthError("INVALID_REFRESH", 401)
  return { user: result.user, tokens: result.tokens }
}
