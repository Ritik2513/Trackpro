import type { Server } from "node:http";

import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { createLogger } from "./config/logger.js";

const env = loadEnv();
const logger = createLogger(env);

let ready = false;
let shuttingDown = false;

const app = createApp(env, logger, () => ready);

const server: Server = app.listen(
  env.PORT,
  env.HOST,
  () => {
    ready = true;

    logger.info(
      {
        host: env.HOST,
        port: env.PORT,
      },
      "HTTP server started",
    );
  },
);

server.on("error", (error) => {
  ready = false;

  logger.fatal(
    { err: error },
    "HTTP server failed",
  );

  process.exit(1);
});

function shutdown(signal: string): void {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  ready = false;

  logger.info(
    { signal },
    "Graceful shutdown initiated",
  );

  const forceShutdown = setTimeout(() => {
    logger.fatal("Graceful shutdown timed out");

    server.closeAllConnections();

    process.exit(1);
  }, env.SHUTDOWN_TIMEOUT_MS);

  forceShutdown.unref();

  server.close((error) => {
    clearTimeout(forceShutdown);

    if (error) {
      logger.error(
        { err: error },
        "HTTP server shutdown failed",
      );

      process.exit(1);
    }

    logger.info("HTTP server closed");

    process.exitCode = 0;
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));
