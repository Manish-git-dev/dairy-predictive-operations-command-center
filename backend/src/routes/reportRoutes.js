import express from "express";

import {
  getReports,
  generateReport,
  getReportById,
  exportReport,
  scheduleReport,
  getReportHistory,
} from "../controllers/reportController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import {
  analyticalAccess,
  managementOnly,
} from "../middleware/rbacMiddleware.js";

import { exportLimiter } from "../middleware/rateLimitMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import {
  auditAction,
  auditDataAccess,
  auditExport,
} from "../middleware/auditMiddleware.js";

import {
  generateReportSchema,
  scheduleReportSchema,
} from "../validators/reportValidator.js";

const router = express.Router();

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Report request validation failed",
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

router.get("/", auditDataAccess, getReports);

router.get("/history", auditDataAccess, getReportHistory);

router.post(
  "/generate",
  requireIdempotencyKey,
  validate(generateReportSchema),
  auditAction("CREATE", "REPORT"),
  generateReport,
);

router.post(
  "/schedule",
  managementOnly,
  requireIdempotencyKey,
  validate(scheduleReportSchema),
  auditAction("CREATE", "REPORT_SCHEDULE"),
  scheduleReport,
);

router.get("/:id/export", exportLimiter, auditExport, exportReport);

router.get("/:id", auditDataAccess, getReportById);

export default router;
