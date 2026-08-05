import express from "express";

import {
  getAnomalies,
  getAnomalyById,
  detectAnomalies,
  explainAnomaly,
  reviewAIOutput,
  getRiskDrillDown,
} from "../controllers/anomalyController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import {
  analyticalAccess,
  managementOnly,
} from "../middleware/rbacMiddleware.js";

import { aiLimiter } from "../middleware/rateLimitMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import {
  auditAction,
  auditAIExecution,
  auditDataAccess,
} from "../middleware/auditMiddleware.js";

import {
  aiReviewSchema,
  anomalyRequestSchema,
} from "../validators/aiReviewValidator.js";

const router = express.Router();

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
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

router.get("/", auditDataAccess, getAnomalies);

router.post(
  "/detect",
  aiLimiter,
  requireIdempotencyKey,
  validate(anomalyRequestSchema),
  auditAIExecution,
  detectAnomalies,
);

router.get("/:id/explanation", aiLimiter, auditAIExecution, explainAnomaly);

router.get("/:id/risk", auditDataAccess, getRiskDrillDown);

router.post(
  "/:id/review",
  managementOnly,
  requireIdempotencyKey,
  validate(aiReviewSchema),
  auditAction("AI_REVIEW", "AI_RUN"),
  reviewAIOutput,
);

router.get("/:id", auditDataAccess, getAnomalyById);

export default router;
