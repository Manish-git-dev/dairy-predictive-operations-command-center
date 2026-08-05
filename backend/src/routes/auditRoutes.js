import express from "express";

import {
  getAuditLogs,
  getAuditLogById,
  getEntityHistory,
  getAuditSummary,
} from "../controllers/auditController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { adminOnly } from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.use(authenticate, requireTenant, enforceTenantIsolation, adminOnly);

router.get("/", getAuditLogs);

router.get("/summary", getAuditSummary);

router.get("/entity/:entityType/:entityId", getEntityHistory);

router.get("/:id", getAuditLogById);

/*
 * Intentionally NO POST, PUT,
 * PATCH or DELETE audit-log routes.
 *
 * Audit records are append-only.
 */

export default router;
