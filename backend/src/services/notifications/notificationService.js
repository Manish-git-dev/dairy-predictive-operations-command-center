import Notification from "../../models/Notification.js";

export const createNotification = async ({
  organisationId,
  userId,
  type,
  title,
  message,
  severity = "INFO",
  relatedEntityType = null,
  relatedEntityId = null,
}) => {
  return Notification.create({
    organisationId,
    userId,
    type,
    title,
    message,
    severity,
    relatedEntityType,
    relatedEntityId,
  });
};

export const getNotifications = async ({
  organisationId,
  userId,
  limit = 50,
}) => {
  const parsedLimit = Math.min(
    Math.max(Number(limit) || 50, 1),
    100,
  );

  const notifications =
    await Notification.findForUser(
      userId,
      organisationId,
      parsedLimit,
    );

  return {
    data: notifications,
    meta: {
      count: notifications.length,
      limit: parsedLimit,
    },
  };
};

export const getUserNotifications = async ({
  organisationId,
  userId,
  limit = 50,
}) => {
  return Notification.findForUser(
    userId,
    organisationId,
    limit,
  );
};

export const getUnreadCount = async ({
  organisationId,
  userId,
}) => {
  return Notification.countUnread(
    userId,
    organisationId,
  );
};

export const markAsRead = async ({
  notificationId,
  organisationId,
  userId,
}) => {
  const notification =
    await Notification.markRead(
      notificationId,
      userId,
      organisationId,
    );

  if (!notification) {
    throw new Error("Notification not found");
  }

  return notification;
};

export const markNotificationRead = async ({
  id,
  organisationId,
  userId,
}) => {
  return markAsRead({
    notificationId: id,
    organisationId,
    userId,
  });
};

export const markAllAsRead = async ({
  organisationId,
  userId,
}) => {
  return Notification.markAllRead(
    userId,
    organisationId,
  );
};

export const clearNotifications = async ({
  ids,
  organisationId,
  userId,
}) => {
  return Notification.deleteSelected(
    ids,
    userId,
    organisationId,
  );
};

/*
 * Notification preferences are not persisted yet
 * because the current database does not contain a
 * notification-preferences table.
 */
export const updatePreferences = async ({
  preferences,
}) => {
  return {
    ...preferences,
    persisted: false,
  };
};

export const sendTaskAssignmentNotification =
  async ({
    organisationId,
    userId,
    task,
  }) => {
    return createNotification({
      organisationId,
      userId,
      type: "TASK_ASSIGNED",
      title: "Task assigned",
      message: `You have been assigned task: ${task.title}`,
      severity:
        task.priority === "URGENT"
          ? "CRITICAL"
          : "INFO",
      relatedEntityType: "TASK",
      relatedEntityId: task.id,
    });
  };

export const sendEscalationNotification =
  async ({
    organisationId,
    userId,
    task,
  }) => {
    return createNotification({
      organisationId,
      userId,
      type: "TASK_ESCALATED",
      title: "Task escalated",
      message: `Task "${task.title}" requires attention.`,
      severity: "WARNING",
      relatedEntityType: "TASK",
      relatedEntityId: task.id,
    });
  };

export const sendAnomalyNotification = async ({
  organisationId,
  userId,
  anomaly,
}) => {
  return createNotification({
    organisationId,
    userId,
    type: "ANOMALY_DETECTED",
    title: `${anomaly.severity} anomaly detected`,
    message: `An anomaly was detected for ${anomaly.metric}.`,
    severity: anomaly.severity,
    relatedEntityType: "ANOMALY",
    relatedEntityId: anomaly.id,
  });
};

export default {
  createNotification,
  getNotifications,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markNotificationRead,
  markAllAsRead,
  clearNotifications,
  updatePreferences,
  sendTaskAssignmentNotification,
  sendEscalationNotification,
  sendAnomalyNotification,
};
