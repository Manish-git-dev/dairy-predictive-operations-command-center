import axiosClient from "./axiosClient";

// ================================
// Users
// ================================

export const getUsers = async (params = {}) => {
  const response = await axiosClient.get("/users", {
    params,
  });

  return response.data;
};

export const getUserById = async (userId) => {
  const response = await axiosClient.get(
    `/users/${userId}`,
  );

  return response.data;
};

export const getRoles = async () => {
  const response = await axiosClient.get(
    "/users/roles",
  );

  return response.data;
};

export const getUserAccessHistory = async (
  userId,
) => {
  const response = await axiosClient.get(
    `/users/${userId}/access-history`,
  );

  return response.data;
};

// ================================
// Audit
// ================================

export const getAuditLogs = async (params = {}) => {
  const response = await axiosClient.get("/audit", {
    params,
  });

  return response.data;
};

export const getAuditSummary = async () => {
  const response = await axiosClient.get(
    "/audit/summary",
  );

  return response.data;
};

export const getAuditLogById = async (
  auditId,
) => {
  const response = await axiosClient.get(
    `/audit/${auditId}`,
  );

  return response.data;
};

export const getEntityAuditHistory = async ({
  entityType,
  entityId,
}) => {
  const response = await axiosClient.get(
    `/audit/entity/${entityType}/${entityId}`,
  );

  return response.data;
};

// ================================
// Settings
// ================================

export const getSettings = async () => {
  const response = await axiosClient.get(
    "/settings",
  );

  return response.data;
};

export const getThresholds = async () => {
  const response = await axiosClient.get(
    "/settings/thresholds/all",
  );

  return response.data;
};

export const getSLARules = async () => {
  const response = await axiosClient.get(
    "/settings/sla-rules/all",
  );

  return response.data;
};

export const getAIConfiguration = async () => {
  const response = await axiosClient.get(
    "/settings/ai/configuration",
  );

  return response.data;
};

export default {
  getUsers,
  getUserById,
  getRoles,
  getUserAccessHistory,

  getAuditLogs,
  getAuditSummary,
  getAuditLogById,
  getEntityAuditHistory,

  getSettings,
  getThresholds,
  getSLARules,
  getAIConfiguration,
};
