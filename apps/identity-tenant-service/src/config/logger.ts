import { pino } from "pino";

import type { Env } from "./env.js";

export function createLogger(env: Env) {
  return pino({
    name: env.SERVICE_NAME,
    level: env.LOG_LEVEL,

    base: {
      service: env.SERVICE_NAME,
      environment: env.NODE_ENV,
    },

    timestamp: pino.stdTimeFunctions.isoTime,

    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        'res.headers["set-cookie"]',
        "password",
        "accessToken",
        "refreshToken",
        "token",
      ],
      censor: "[REDACTED]",
    },
  });
}
