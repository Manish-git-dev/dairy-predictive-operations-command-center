import express from "express";

import {
  generateForecast,
  getForecasts,
  getForecastById,
  explainForecast,
  compareForecastWithActual,
  getCapacityForecast,
} from "../controllers/forecastController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { analyticalAccess } from "../middleware/rbacMiddleware.js";

import { aiLimiter } from "../middleware/rateLimitMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import {
  auditAIExecution,
  auditDataAccess,
} from "../middleware/auditMiddleware.js";

import { predictionRequestSchema } from "../validators/aiReviewValidator.js";

const router = express.Router();

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Prediction request validation failed",
          details: result.error.issues,
        },
      });
    }

    req.body = result.data;
    next();
  };
};

router.use(
  authenticate,
  requireTenant,
  enforceTenantIsolation,
  analyticalAccess,
);

router.get("/", getForecasts);

router.get("/capacity", auditDataAccess, getCapacityForecast);

router.post(
  "/",
  aiLimiter,
  requireIdempotencyKey,
  validate(predictionRequestSchema),
  auditAIExecution,
  generateForecast,
);

router.get("/:id/comparison", auditDataAccess, compareForecastWithActual);

router.get("/:id/explanation", aiLimiter, auditAIExecution, explainForecast);

router.get("/:id", auditDataAccess, getForecastById);

export default router;
