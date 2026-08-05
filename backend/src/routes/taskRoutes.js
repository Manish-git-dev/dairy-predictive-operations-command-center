import express from "express";

import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  assignTask,
  escalateTask,
  closeTask,
  getTaskTimeline,
} from "../controllers/taskController.js";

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
  createTaskSchema,
  updateTaskSchema,
  assignTaskSchema,
  escalateTaskSchema,
} from "../validators/taskValidator.js";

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
  authenticatedRoles,
);

router.get("/", auditDataAccess, getTasks);

router.get("/:id/timeline", auditDataAccess, getTaskTimeline);

router.get("/:id", auditDataAccess, getTaskById);

router.post(
  "/",
  managementOnly,
  requireIdempotencyKey,
  validate(createTaskSchema),
  auditAction("CREATE", "TASK"),
  createTask,
);

router.put(
  "/:id",
  validate(updateTaskSchema),
  auditAction("UPDATE", "TASK"),
  updateTask,
);

router.post(
  "/:id/assign",
  managementOnly,
  requireIdempotencyKey,
  validate(assignTaskSchema),
  auditAction("ASSIGN", "TASK"),
  assignTask,
);

router.post(
  "/:id/escalate",
  managementOnly,
  requireIdempotencyKey,
  validate(escalateTaskSchema),
  auditAction("ESCALATE", "TASK"),
  escalateTask,
);

router.post(
  "/:id/close",
  managementOnly,
  requireIdempotencyKey,
  auditAction("CLOSE", "TASK"),
  closeTask,
);

export default router;
