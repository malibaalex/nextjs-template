import { z } from "zod"

export class ValidationError extends Error {
  constructor(public readonly issues: z.ZodIssue[]) {
    super("Request validation failed")
    this.name = "ValidationError"
  }
}

export const parseInput = <TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
): z.output<TSchema> => {
  const result = schema.safeParse(input)
  if (!result.success) throw new ValidationError(result.error.issues)
  return result.data
}

export const parseJson = async <TSchema extends z.ZodType>(
  request: Request,
  schema: TSchema,
): Promise<z.output<TSchema>> => {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw new ValidationError([
      { code: "custom", path: [], message: "Request body must be valid JSON" },
    ])
  }
  return parseInput(schema, body)
}
