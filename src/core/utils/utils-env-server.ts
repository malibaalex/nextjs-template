import "server-only"
import { z } from "zod"

const serverEnvSchema = z.object({
  // Server
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  APP_ORIGIN: z.url(),

  // Database
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // JWT
  JWT_ACCESS_SECRET_KEY: z
    .string()
    .refine((value) => Buffer.byteLength(value) >= 32, {
      message: "JWT_ACCESS_SECRET_KEY must contain at least 32 bytes",
    }),
  JWT_ACCESS_SECRET_KEY_EXPIRES_IN: z.coerce
    .number()
    .int()
    .positive()
    .default(900),
  JWT_REFRESH_SECRET_KEY: z
    .string()
    .refine((value) => Buffer.byteLength(value) >= 32, {
      message: "JWT_REFRESH_SECRET_KEY must contain at least 32 bytes",
    }),
  JWT_REFRESH_SECRET_KEY_EXPIRES_IN: z.coerce
    .number()
    .int()
    .positive()
    .default(604800),

  // Cookie
  COOKIE_SECRET: z.string().refine((value) => Buffer.byteLength(value) >= 32, {
    message: "COOKIE_SECRET must contain at least 32 bytes",
  }),
})

const parsed = serverEnvSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  APP_ORIGIN: process.env.APP_ORIGIN,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_ACCESS_SECRET_KEY: process.env.JWT_ACCESS_SECRET_KEY,
  JWT_ACCESS_SECRET_KEY_EXPIRES_IN:
    process.env.JWT_ACCESS_SECRET_KEY_EXPIRES_IN,
  JWT_REFRESH_SECRET_KEY: process.env.JWT_REFRESH_SECRET_KEY,
  JWT_REFRESH_SECRET_KEY_EXPIRES_IN:
    process.env.JWT_REFRESH_SECRET_KEY_EXPIRES_IN,
  COOKIE_SECRET: process.env.COOKIE_SECRET,
})

if (!parsed.success) {
  console.error(
    "Invalid server environment variables:",
    z.flattenError(parsed.error).fieldErrors,
  )
  throw new Error("Invalid server environment variables")
}

/**
 * Exports the validated and strictly typed server environment object.
 */
export const env = parsed.data

export type Env = typeof env
