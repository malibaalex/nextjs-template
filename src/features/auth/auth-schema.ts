import { z } from "zod"

export const userFields = {
  email: z
    .email()
    .max(254)
    .transform((value) => value.trim().toLowerCase()),
  fullName: z.string().trim().min(1).max(100),
  password: z.string().min(12).max(128),
  signInPassword: z.string().min(1).max(128),
}

export const userSchemas = {
  create: z.object({
    email: userFields.email,
    fullName: userFields.fullName,
    password: userFields.password,
  }),

  signin: z.object({
    email: userFields.email,
    password: userFields.signInPassword,
  }),

  update: z.object({
    fullName: userFields.fullName,
  }),
}

export type CreateUserInput = z.output<typeof userSchemas.create>
export type SignInInput = z.output<typeof userSchemas.signin>
export type UpdateUserInput = z.output<typeof userSchemas.update>
