// Utility placeholder.
export const PERMISSIONS = Object.freeze({
  AI_REVIEW: "AI_REVIEW",

  ANOMALY_READ: "ANOMALY_READ",
  ANOMALY_RUN: "ANOMALY_RUN",

  AUDIT_READ: "AUDIT_READ",

  DASHBOARD_READ: "DASHBOARD_READ",

  FORECAST_READ: "FORECAST_READ",
  FORECAST_RUN: "FORECAST_RUN",

  REPORT_EXPORT: "REPORT_EXPORT",
  REPORT_GENERATE: "REPORT_GENERATE",
  REPORT_READ: "REPORT_READ",

  SETTINGS_MANAGE: "SETTINGS_MANAGE",

  TASK_ASSIGN: "TASK_ASSIGN",
  TASK_ESCALATE: "TASK_ESCALATE",
  TASK_READ: "TASK_READ",
  TASK_WRITE: "TASK_WRITE",

  USER_MANAGE: "USER_MANAGE",

  WORKFLOW_READ: "WORKFLOW_READ",
  WORKFLOW_WRITE: "WORKFLOW_WRITE",
});

export const hasPermission = (permissions, permission) => {
  if (!Array.isArray(permissions)) {
    return false;
  }

  return permissions.includes(permission);
};

export const hasEveryPermission = (permissions, requiredPermissions = []) => {
  if (!requiredPermissions.length) {
    return true;
  }

  return requiredPermissions.every((permission) =>
    hasPermission(permissions, permission),
  );
};

export const hasAnyPermission = (permissions, requiredPermissions = []) => {
  if (!requiredPermissions.length) {
    return true;
  }

  return requiredPermissions.some((permission) =>
    hasPermission(permissions, permission),
  );
};
