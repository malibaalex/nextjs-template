import "server-only"

import { prisma } from "@/core/base/base-db"
import type { CreateUserInput } from "../auth-schema"
import { hashPassword } from "../primitives/auth-password"
import { hashRefreshToken, issueTokens } from "../primitives/auth-token"
import {
  AuthError,
  isUniqueConstraintError,
  publicUserSelect,
} from "./auth-shared"

export const signUp = async (input: CreateUserInput) => {
  const passwordHash = await hashPassword(input.password)

  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          fullName: input.fullName,
          password: passwordHash,
        },
        select: publicUserSelect,
      })

      const tokens = await issueTokens(user.id)
      await tx.refreshToken.create({
        data: {
          token: hashRefreshToken(tokens.refreshToken),
          userId: user.id,
          expiresAt: tokens.refreshExpiresAt,
        },
      })

      return { user, tokens }
    })
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new AuthError("EMAIL_TAKEN", 409)
    throw error
  }
}
