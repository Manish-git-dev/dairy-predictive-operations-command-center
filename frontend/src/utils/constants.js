// Utility placeholder.
export const APP_NAME = "Dairy Predictive Operations Command Center";

export const USER_ROLES = Object.freeze({
  OPERATIONS_ADMIN: "OPERATIONS_ADMIN",
  MANAGER: "MANAGER",
  ANALYST: "ANALYST",
  FIELD_STAFF: "FIELD_STAFF",
});

export const USER_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  LOCKED: "LOCKED",
});

export const TASK_STATUS = Object.freeze({
  OPEN: "OPEN",
  ASSIGNED: "ASSIGNED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
});

export const PRIORITY = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
});

export const RISK_LEVEL = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
});

export const ROUTES = Object.freeze({
  LOGIN: "/login",
  DASHBOARD: "/dashboard",

  WORKFLOWS: "/workflows",
  TASKS: "/tasks",
  PREVENTIVE_ACTIONS: "/preventive-actions",

  FORECASTS: "/forecasts",
  ANOMALIES: "/anomalies",
  PREDICTIONS: "/predictions",

  REPORTS: "/reports",
  NOTIFICATIONS: "/notifications",

  USERS: "/users",
  SETTINGS: "/settings",
});
