import express from "express";

import {
  getDashboard,
  getKPIs,
  getKPITrends,
  getCommandCentreSummary,
} from "../controllers/dashboardController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { authenticatedRoles } from "../middleware/rbacMiddleware.js";

import { auditDataAccess } from "../middleware/auditMiddleware.js";

const router = express.Router();

router.use(
  authenticate,
  requireTenant,
  enforceTenantIsolation,
  authenticatedRoles,
);

router.get("/", auditDataAccess, getDashboard);

router.get("/kpis", auditDataAccess, getKPIs);

router.get("/trends", auditDataAccess, getKPITrends);

router.get("/command-centre", auditDataAccess, getCommandCentreSummary);

export default router;
