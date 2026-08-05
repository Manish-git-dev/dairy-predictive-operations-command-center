import express from "express";

import {
  getWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  getWorkflowHistory,
  getWorkflowSummary,
} from "../controllers/workflowController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import {
  authenticatedRoles,
  managementOnly,
} from "../middleware/rbacMiddleware.js";

import { auditAction, auditDataAccess } from "../middleware/auditMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import {
  createWorkflowSchema,
  updateWorkflowSchema,
  workflowQuerySchema,
} from "../validators/workflowValidator.js";

const router = express.Router();

const validateBody = (schema) => {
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

const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Query validation failed",
          details: result.error.issues,
        },
      });
    }

    req.validatedQuery = result.data;

    next();
  };
};

router.use(
  authenticate,
  requireTenant,
  enforceTenantIsolation,
  authenticatedRoles,
);

router.get(
  "/",
  validateQuery(workflowQuerySchema),
  auditDataAccess,
  getWorkflows,
);

router.get("/summary", auditDataAccess, getWorkflowSummary);

router.get("/:id/history", auditDataAccess, getWorkflowHistory);

router.get("/:id", auditDataAccess, getWorkflowById);

router.post(
  "/",
  managementOnly,
  requireIdempotencyKey,
  validateBody(createWorkflowSchema),
  auditAction("CREATE", "WORKFLOW"),
  createWorkflow,
);

router.put(
  "/:id",
  validateBody(updateWorkflowSchema),
  auditAction("UPDATE", "WORKFLOW"),
  updateWorkflow,
);

export default router;
