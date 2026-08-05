import axiosClient from "./axiosClient";

export const getNotifications = async (params = {}) => {
  const response = await axiosClient.get(
    "/notifications",
    {
      params,
    },
  );

  return response.data;
};

export const getUnreadCount = async () => {
  const response = await axiosClient.get(
    "/notifications/unread-count",
  );

  return response.data;
};

export const markNotificationAsRead = async (
  notificationId,
) => {
  const response = await axiosClient.put(
    `/notifications/${notificationId}/read`,
  );

  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axiosClient.put(
    "/notifications/read-all",
  );

  return response.data;
};

export const clearNotifications = async (ids) => {
  const response = await axiosClient.delete(
    "/notifications",
    {
      data: {
        ids,
      },
    },
  );

  return response.data;
};

export default {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearNotifications,
};
