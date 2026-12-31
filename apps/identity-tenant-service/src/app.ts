import { randomUUID } from "node:crypto";

import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";

import type { Env } from "./config/env.js";
import { createLogger } from "./config/logger.js";
import { errorHandler } from "./errors/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { createHealthRouter } from "./routes/health.routes.js";

export function createApp(
  env: Env,
  logger = createLogger(env),
  isReady: () => boolean = () => true,
): Express {
  const app = express();

  app.disable("x-powered-by");

  //HTTP Logging and request correlation
  app.use(
    pinoHttp({
      logger,
      genReqId: (_req, res) => {
        const requestId = randomUUID();

        res.setHeader("X-Request-Id", requestId);

        return requestId;
      },
    }),
  );

  //Security headers
  app.use(helmet());

  //Request body parsing
  app.use(express.json({ limit: "100kb" }));

  //Health endpoints
  app.use("/health", createHealthRouter(env.SERVICE_NAME, isReady));

  //Application routes will be registered  here
  //Error middleware must remain last
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
