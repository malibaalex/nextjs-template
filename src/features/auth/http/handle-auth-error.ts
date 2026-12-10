import "server-only"
import { AppError, errorResponse, HTTP_STATUS } from "@/core/base/base-error"
import { ValidationError } from "@/core/base/base-validator"
import logger from "@/core/utils/utils-logger"

export const handleAuthError = (error: unknown) => {
  if (error instanceof ValidationError) {
    return errorResponse(
      {
        code: "BAD_REQUEST",
        message: error.message,
        status: HTTP_STATUS.BAD_REQUEST,
      },
      { issues: error.issues },
    )
  }

  if (error instanceof AppError) {
    return errorResponse(error)
  }

  logger.error({ err: error }, "Unhandled authentication route error")
  return errorResponse({
    code: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred",
    status: HTTP_STATUS.SERVER_ERROR,
  })
}
