// Domain service placeholder.
import SLARule from "../models/SLARule.js";

export const getSLARule = async ({ organisationId, workflowType }) => {
  return SLARule.findByWorkflow(organisationId, workflowType);
};

export const calculateSLAStatus = ({
  createdAt,
  dueAt,
  completedAt = null,
}) => {
  const now = completedAt ? new Date(completedAt) : new Date();

  const due = new Date(dueAt);

  const created = new Date(createdAt);

  const totalWindow = due.getTime() - created.getTime();

  const elapsed = now.getTime() - created.getTime();

  const remaining = due.getTime() - now.getTime();

  const breached = remaining < 0;

  let status = "ON_TRACK";

  if (breached) {
    status = "BREACHED";
  } else if (totalWindow > 0 && elapsed / totalWindow >= 0.8) {
    status = "AT_RISK";
  }

  return {
    status,
    breached,

    remainingMinutes: Math.round(remaining / 60000),

    progressPercentage:
      totalWindow <= 0
        ? 100
        : Number(
            Math.min(100, Math.max(0, (elapsed / totalWindow) * 100)).toFixed(
              2,
            ),
          ),
  };
};

export const getSLARules = async ({ organisationId }) => {
  return SLARule.findAll(organisationId);
};

export const updateSLARule = async ({ id, organisationId, ...changes }) => {
  const rule = await SLARule.update(id, organisationId, changes);

  if (!rule) {
    const error = new Error("SLA rule not found");
    error.statusCode = 404;
    throw error;
  }

  return rule;
};

export default {
  getSLARule,
  getSLARules,
  updateSLARule,
  calculateSLAStatus,
};
