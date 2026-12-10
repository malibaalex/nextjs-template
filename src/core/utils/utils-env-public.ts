import { z } from "zod"

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url(),
})

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
})

if (!parsed.success) {
  console.error(
    "Invalid public environment variables:",
    z.flattenError(parsed.error).fieldErrors,
  )
  throw new Error("Invalid public environment variables")
}

/**
 * Exports the validated and strictly typed public environment object.
 * Safe to import in both Client and Server Components.
 */
export const publicEnv = parsed.data

export type PublicEnv = typeof publicEnv
