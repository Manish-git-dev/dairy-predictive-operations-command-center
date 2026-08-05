import express from "express";

import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  clearNotifications,
  updatePreferences,
} from "../controllers/notificationController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  requireTenant,
  enforceTenantIsolation,
} from "../middleware/tenantMiddleware.js";

import { authenticatedRoles } from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.use(
  authenticate,
  requireTenant,
  enforceTenantIsolation,
  authenticatedRoles,
);

router.get("/", getNotifications);

router.get("/unread-count", getUnreadCount);

router.put("/read-all", markAllAsRead);

router.put("/:id/read", markAsRead);

router.delete("/", clearNotifications);

router.put("/preferences", updatePreferences);

export default router;
