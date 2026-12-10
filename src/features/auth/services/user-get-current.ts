import "server-only"

import { prisma } from "@/core/base/base-db"
import { verifyAccessToken } from "../primitives/auth-token"
import { AuthError, publicUserSelect, type PublicUser } from "./auth-shared"

export const getCurrentUser = async (
  rawAccessToken: string,
): Promise<PublicUser> => {
  const verified = await verifyAccessToken(rawAccessToken)
  if (!verified) throw new AuthError("INVALID_CREDENTIALS", 401)

  const user = await prisma.user.findUnique({
    where: { id: verified.userId },
    select: publicUserSelect,
  })

  if (!user) throw new AuthError("INVALID_CREDENTIALS", 401)
  if (user.status !== "ACTIVE") throw new AuthError("ACCOUNT_DISABLED", 403)
  return user
}
