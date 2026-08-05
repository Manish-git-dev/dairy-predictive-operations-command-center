import * as notificationService from "../services/notifications/notificationService.js";

let running = false;

export const runNotificationJob = async () => {
  if (running) {
    console.warn("[NotificationJob] Previous execution is still running.");

    return;
  }

  running = true;

  try {
    const result = await notificationService.processPendingNotifications();

    console.log("[NotificationJob] Completed.", {
      processed: result?.processed ?? 0,
      delivered: result?.delivered ?? 0,
      failed: result?.failed ?? 0,
    });

    return result;
  } catch (error) {
    console.error("[NotificationJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startNotificationJob = (intervalMinutes = 5) => {
  const intervalMs = intervalMinutes * 60 * 1000;

  return setInterval(() => {
    runNotificationJob().catch(() => {});
  }, intervalMs);
};
