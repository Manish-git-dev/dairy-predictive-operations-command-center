// Domain service placeholder.
import Threshold from "../models/Threshold.js";

const compare = (value, threshold, operator) => {
  switch (operator) {
    case "LESS_THAN":
      return value < threshold;

    case "LESS_THAN_OR_EQUAL":
      return value <= threshold;

    case "GREATER_THAN_OR_EQUAL":
      return value >= threshold;

    case "EQUAL":
      return value === threshold;

    case "GREATER_THAN":
    default:
      return value > threshold;
  }
};

export const evaluateThreshold = ({
  value,
  warningValue,
  criticalValue,
  operator,
}) => {
  const numericValue = Number(value);

  if (compare(numericValue, Number(criticalValue), operator)) {
    return "CRITICAL";
  }

  if (compare(numericValue, Number(warningValue), operator)) {
    return "WARNING";
  }

  return "NORMAL";
};

export const evaluateMetric = async ({ organisationId, metric, value }) => {
  const thresholds = await Threshold.findAll(organisationId);

  const threshold = thresholds.find(
    (item) => item.metric === metric && item.enabled !== false,
  );

  if (!threshold) {
    return {
      metric,
      value,
      status: "NO_THRESHOLD",
    };
  }

  return {
    metric,
    value,

    status: evaluateThreshold({
      value,

      warningValue: threshold.warning_value,

      criticalValue: threshold.critical_value,

      operator: threshold.operator,
    }),

    threshold,
  };
};

export const createThreshold = async (data) => {
  return Threshold.create(data);
};

export const getThresholds = async ({ organisationId }) => {
  return Threshold.findAll(organisationId);
};

export const updateThreshold = async ({ id, organisationId, ...changes }) => {
  const threshold = await Threshold.update(id, organisationId, changes);

  if (!threshold) {
    const error = new Error("Threshold not found");
    error.statusCode = 404;
    throw error;
  }

  return threshold;
};

export default {
  evaluateThreshold,
  evaluateMetric,
  createThreshold,
  getThresholds,
  updateThreshold,
};
