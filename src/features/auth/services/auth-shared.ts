import "server-only"
import { Prisma } from "@/generated/prisma/client"

export class AuthError extends Error {
  constructor(
    public readonly code:
      | "EMAIL_TAKEN"
      | "INVALID_CREDENTIALS"
      | "ACCOUNT_DISABLED"
      | "INVALID_REFRESH",
    public readonly status: 401 | 403 | 409,
  ) {
    super(code)
    this.name = "AuthError"
  }
}

export const publicUserSelect = {
  id: true,
  email: true,
  fullName: true,
  status: true,
  createdAt: true,
} satisfies Prisma.UserSelect

export type PublicUser = Prisma.UserGetPayload<{
  select: typeof publicUserSelect
}>

export const isUniqueConstraintError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002"
