import express from "express";

import authRoutes from "./authRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import workflowRoutes from "./workflowRoutes.js";
import forecastRoutes from "./forecastRoutes.js";
import anomalyRoutes from "./anomalyRoutes.js";
import taskRoutes from "./taskRoutes.js";
import reportRoutes from "./reportRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import userRoutes from "./userRoutes.js";
import auditRoutes from "./auditRoutes.js";
import settingsRoutes from "./settingsRoutes.js";

const router = express.Router();

/*
 * API health endpoint.
 *
 * This endpoint does not require authentication
 * so deployment platforms can verify that the
 * API process is alive.
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,

    message: "Dairy Predictive Operations Command Center API is running",

    data: {
      status: "healthy",

      timestamp: new Date().toISOString(),

      environment: process.env.NODE_ENV || "development",

      version: "v1",
    },
  });
});

/*
 * API modules
 */

router.use("/auth", authRoutes);

router.use("/dashboard", dashboardRoutes);

router.use("/workflows", workflowRoutes);

router.use("/forecasts", forecastRoutes);

router.use("/anomalies", anomalyRoutes);

router.use("/tasks", taskRoutes);

router.use("/reports", reportRoutes);

router.use("/notifications", notificationRoutes);

router.use("/users", userRoutes);

router.use("/audit", auditRoutes);

router.use("/settings", settingsRoutes);

export default router;
