import express from "express";

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
  getRoles,
  getAccessHistory,
} from "../controllers/userController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { adminOnly } from "../middleware/rbacMiddleware.js";

import { requireIdempotencyKey } from "../middleware/idempotencyMiddleware.js";

import { auditAction, auditDataAccess } from "../middleware/auditMiddleware.js";

const router = express.Router();

router.use(authenticate, requireTenant, enforceTenantIsolation, adminOnly);

router.get("/roles", auditDataAccess, getRoles);

router.get("/", auditDataAccess, getUsers);

router.post(
  "/",
  requireIdempotencyKey,
  auditAction("CREATE", "USER"),
  createUser,
);

router.get("/:id/access-history", auditDataAccess, getAccessHistory);

router.get("/:id", auditDataAccess, getUserById);

router.put("/:id", auditAction("UPDATE", "USER"), updateUser);

router.post(
  "/:id/activate",
  requireIdempotencyKey,
  auditAction("ACTIVATE", "USER"),
  activateUser,
);

router.post(
  "/:id/deactivate",
  requireIdempotencyKey,
  auditAction("DEACTIVATE", "USER"),
  deactivateUser,
);

export default router;
