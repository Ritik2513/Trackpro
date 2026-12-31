import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { createLogger } from "../src/config/logger.js";

const env = loadEnv({
  NODE_ENV: "test",
  SERVICE_NAME: "identity-tenant-service",
  HOST: "127.0.0.1",
  PORT: "4001",
  LOG_LEVEL: "silent",
});

const logger = createLogger(env);

const app = createApp(env, logger);

describe("Identity and Tenant Service", () => {
  it("returns a successful liveness response", async () => {
    const response = await request(app).get("/health/live");

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      status: "alive",
      service: "identity-tenant-service",
    });
  });

  it("returns readiness when the service is ready", async () => {
    const response = await request(app).get("/health/ready");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ready");
  });

  it("returns 503 when the service is not ready", async () => {
    const unavailableApp = createApp(env, logger, () => false);

    const response = await request(unavailableApp).get("/health/ready");

    expect(response.status).toBe(503);
    expect(response.body.status).toBe("not_ready");
  });

  it("returns a standardized 404 error", async () => {
    const response = await request(app).get("/unknown");

    expect(response.status).toBe(404);

    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: "ROUTE_NOT_FOUND",
      },
    });

    expect(response.body.requestId).toBe(response.headers["x-request-id"]);
  });

  it("generates a unique request ID for every request", async () => {
    const first = await request(app).get("/health/live");
    const second = await request(app).get("/health/live");

    expect(first.headers["x-request-id"]).toBeDefined();
    expect(second.headers["x-request-id"]).toBeDefined();

    expect(first.headers["x-request-id"]).not.toBe(second.headers["x-request-id"]);
  });

  it("includes security headers", async () => {
    const response = await request(app).get("/health/live");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("rejects malformed JSON", async () => {
    const response = await request(app)
      .post("/unknown")
      .set("Content-Type", "application/json")
      .send('{"invalid":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
  });

  it("rejects oversized JSON payloads", async () => {
    const response = await request(app)
      .post("/unknown")
      .send({
        data: "a".repeat(110 * 1024),
      });

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });
});

describe("Environment validation", () => {
  it("rejects an invalid port", () => {
    expect(() =>
      loadEnv({
        SERVICE_NAME: "identity-tenant-service",
        PORT: "invalid",
      }),
    ).toThrow("Invalid environment configuration");
  });

  it("rejects missing required environment variables", () => {
    expect(() => loadEnv({})).toThrow("Invalid environment configuration");
  });
});
