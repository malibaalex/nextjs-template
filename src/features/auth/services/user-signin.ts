import "server-only"

import { prisma } from "@/core/base/base-db"
import { verifyPassword } from "../primitives/auth-password"
import { hashRefreshToken, issueTokens } from "../primitives/auth-token"
import type { SignInInput } from "../auth-schema"
import { AuthError, publicUserSelect } from "./auth-shared"

export const signIn = async (input: SignInInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { ...publicUserSelect, password: true },
  })

  if (!user) throw new AuthError("INVALID_CREDENTIALS", 401)
  if (user.status !== "ACTIVE") throw new AuthError("ACCOUNT_DISABLED", 403)

  const validPassword = await verifyPassword(input.password, user.password)
  if (!validPassword) throw new AuthError("INVALID_CREDENTIALS", 401)

  const tokens = await issueTokens(user.id)
  await prisma.refreshToken.create({
    data: {
      token: hashRefreshToken(tokens.refreshToken),
      userId: user.id,
      expiresAt: tokens.refreshExpiresAt,
    },
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: password, ...publicUser } = user
  return { user: publicUser, tokens }
}
