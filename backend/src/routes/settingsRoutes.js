import express from "express";

import {
  getSettings,
  updateSetting,
  getThresholds,
  createThreshold,
  updateThreshold,
  getSLARules,
  updateSLARule,
  getAISettings,
} from "../controllers/settingsController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { adminOnly } from "../middleware/rbacMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import {
  auditConfigurationChange,
  auditDataAccess,
} from "../middleware/auditMiddleware.js";

const router = express.Router();

router.use(authenticate, requireTenant, enforceTenantIsolation, adminOnly);

router.get("/", auditDataAccess, getSettings);

router.put("/:key", auditConfigurationChange, updateSetting);

router.get("/thresholds/all", auditDataAccess, getThresholds);

router.post(
  "/thresholds",
  requireIdempotencyKey,
  auditConfigurationChange,
  createThreshold,
);

router.put("/thresholds/:id", auditConfigurationChange, updateThreshold);

router.get("/sla-rules/all", auditDataAccess, getSLARules);

router.put("/sla-rules/:id", auditConfigurationChange, updateSLARule);

router.get("/ai/configuration", auditDataAccess, getAISettings);

export default router;
