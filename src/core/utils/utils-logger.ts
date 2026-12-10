import "server-only"

import pino from "pino"
import { env } from "./utils-env-server"

export const logger = pino({
  level:
    env.NODE_ENV === "test"
      ? "silent"
      : env.NODE_ENV === "development"
        ? "debug"
        : "info",
  redact: {
    paths: [
      "password",
      "*.password",
      "token",
      "*.token",
      "accessToken",
      "refreshToken",
      "access_token",
      "refresh_token",
      "req.headers.authorization",
      "req.headers.cookie",
    ],
    censor: "[REDACTED]",
  },
  base: { environment: env.NODE_ENV },
})

export default logger
