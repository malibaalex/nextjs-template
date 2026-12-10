import "server-only"
import { Prisma } from "@/generated/prisma/client"
import { AppError } from "@/core/base/base-error"
import {
  AUTH_ERRORS,
  type AuthErrorCode,
  type AuthErrorKey,
} from "@/features/auth/auth-constants"

export class AuthError extends AppError {
  declare public readonly code: AuthErrorCode

  constructor(key: AuthErrorKey, customMessage?: string) {
    super(AUTH_ERRORS[key], customMessage)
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
