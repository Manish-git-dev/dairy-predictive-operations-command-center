import * as notificationService from "../services/notifications/notificationService.js";
import { sendSuccess } from "../utils/responseHelpers.js";

export const getNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getNotifications({
      ...req.query,
      userId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Notifications retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await notificationService.getUnreadCount({
      userId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Unread notification count retrieved",
      data: { count },
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead({
      notificationId: req.params.id,
      userId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead({
      userId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "All notifications marked as read",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const clearNotifications = async (req, res, next) => {
  try {
    await notificationService.clearNotifications({
      ids: req.body.ids,
      userId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Selected notifications cleared",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const preferences = await notificationService.updatePreferences({
      userId: req.user.id,
      organisationId: req.user.organisationId,
      preferences: req.body,
    });

    return sendSuccess(res, {
      message: "Notification preferences updated",
      data: preferences,
    });
  } catch (error) {
    next(error);
  }
};
