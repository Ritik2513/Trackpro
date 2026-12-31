
import type { ErrorRequestHandler } from "express";

import { ZodError } from "zod";

import { AppError } from "../errors/app-error.js";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const requestId = String(req.id);

  if (error instanceof AppError) {
    req.log.warn(
      {
        code: error.code,
        statusCode: error.statusCode,
      },
      error.message,
    );

    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
      requestId,
    });

    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      requestId,
    });

    return;
  }

  if (typeof error === "object" && error !== null && "type" in error) {
    if (error.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        error: {
          code: "INVALID_JSON",
          message: "Request body contains invalid JSON",
        },
        requestId,
      });

      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({
        success: false,
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body exceeds the permitted size",
        },
        requestId,
      });

      return;
    }
  }

  req.log.error(
    {
      errorName: error instanceof Error ? error.name : "UnknownError",
      stack: error instanceof Error ? error.stack?.split("\n").slice(1).join("\n") : undefined,
    },
    "Unhandled application error",
  );

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
    requestId,
  });
};
