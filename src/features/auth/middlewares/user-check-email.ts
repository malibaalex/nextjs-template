import "server-only"

import { prisma } from "@/core/base/base-db"
import { AuthError } from "../services"

export const checkExistingEmail = async (email: string): Promise<void> => {
  const normalizedEmail = email.trim().toLowerCase()

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  })

  if (existing) throw new AuthError("EMAIL_TAKEN", 409)
}
