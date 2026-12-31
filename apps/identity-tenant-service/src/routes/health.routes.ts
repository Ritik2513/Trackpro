
import { Router } from "express";

export function createHealthRouter(
  serviceName: string,
  isReady: () => boolean,
):Router {
  const router = Router();

  router.get("/live", (_req, res) => {
    res.status(200).json({
      status: "alive",
      service: serviceName,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  router.get("/ready", (_req, res) => {
    const ready = isReady();

    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "not_ready",
      service: serviceName,
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
