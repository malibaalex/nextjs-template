import "server-only"

import { prisma } from "@/core/base/base-db"
import type { CreateUserInput } from "../auth-schema"
import { hashPassword } from "../primitives/auth-password"
import {
  AuthError,
  isUniqueConstraintError,
  publicUserSelect,
  type PublicUser,
} from "./auth-shared"

export const signUp = async (input: CreateUserInput): Promise<PublicUser> => {
  const passwordHash = await hashPassword(input.password)

  try {
    return await prisma.user.create({
      data: {
        email: input.email,
        fullName: input.fullName,
        password: passwordHash,
      },
      select: publicUserSelect,
    })
  } catch (error) {
    if (isUniqueConstraintError(error)) throw new AuthError("EMAIL_TAKEN", 409)
    throw error
  }
}
