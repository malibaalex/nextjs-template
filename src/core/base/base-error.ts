import { NextResponse } from "next/server"

export const HTTP_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  SERVER_ERROR: 500,
} as const

export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]

export type HttpErrorStatus = Exclude<
  HttpStatus,
  typeof HTTP_STATUS.SUCCESS | typeof HTTP_STATUS.CREATED
>

export interface ErrorDefinition {
  readonly code: string
  readonly message: string
  readonly status: HttpErrorStatus
}

export class AppError extends Error {
  public readonly code: string
  public readonly status: HttpErrorStatus

  constructor(definition: ErrorDefinition, customMessage?: string) {
    super(customMessage ?? definition.message)
    this.name = this.constructor.name
    this.code = definition.code
    this.status = definition.status
  }
}

export const errorResponse = (
  definition: ErrorDefinition,
  options?: {
    message?: string
    issues?: unknown
    headers?: HeadersInit
  },
) =>
  NextResponse.json(
    {
      error: {
        code: definition.code,
        message: options?.message ?? definition.message,
        ...(options?.issues !== undefined && { issues: options.issues }),
      },
    },
    {
      status: definition.status,
      headers: options?.headers,
    },
  )
