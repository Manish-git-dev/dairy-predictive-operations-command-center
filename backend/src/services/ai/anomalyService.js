// AI service placeholder.
import AnomalyEvent from "../../models/AnomalyEvent.js";
import AIRun from "../../models/AIRun.js";
import ModelVersion from "../../models/ModelVersion.js";

const mean = (values) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const stdDev = (values, average) => {
  const variance =
    values.reduce((sum, value) => sum + Math.pow(value - average, 2), 0) /
    values.length;

  return Math.sqrt(variance);
};

const severityFromZScore = (absoluteZ) => {
  if (absoluteZ >= 4) {
    return "CRITICAL";
  }

  if (absoluteZ >= 3) {
    return "HIGH";
  }

  if (absoluteZ >= 2) {
    return "MEDIUM";
  }

  return "LOW";
};

export const detectStatisticalAnomaly = ({
  historicalValues,
  observedValue,
  threshold = 2,
}) => {
  if (!historicalValues || historicalValues.length < 3) {
    throw new Error("At least three historical observations are required");
  }

  const values = historicalValues.map(Number);

  const observed = Number(observedValue);

  const average = mean(values);

  const deviation = stdDev(values, average);

  const zScore =
    deviation === 0
      ? observed === average
        ? 0
        : 999
      : (observed - average) / deviation;

  const absoluteZ = Math.abs(zScore);

  return {
    isAnomaly: absoluteZ >= threshold,

    observedValue: observed,

    expectedValue: Number(average.toFixed(2)),

    deviation: Number((observed - average).toFixed(2)),

    zScore: Number(zScore.toFixed(3)),

    severity: severityFromZScore(absoluteZ),

    confidence: Number(Math.min(0.99, 0.5 + absoluteZ / 10).toFixed(2)),
  };
};

export const detectAndStoreAnomaly = async ({
  organisationId,
  userId,
  metric,
  entityType,
  entityId,
  historicalValues,
  observedValue,
}) => {
  const detection = detectStatisticalAnomaly({
    historicalValues,
    observedValue,
  });

  const model = await ModelVersion.findActive("ANOMALY_DETECTION");

  const aiRun = await AIRun.create({
    organisationId,

    modelVersionId: model?.id || null,

    runType: "ANOMALY_DETECTION",

    inputSnapshot: {
      metric,
      entityType,
      entityId,
      historicalValues,
      observedValue,
    },

    output: detection,

    confidence: detection.confidence,

    explanation:
      "Anomaly evaluated using deviation from recent historical behaviour.",

    requestedBy: userId,
  });

  if (!detection.isAnomaly) {
    return {
      aiRun,
      anomaly: null,
      detection,
    };
  }

  const anomaly = await AnomalyEvent.create({
    organisationId,

    metric,

    entityType,

    entityId,

    observedValue: detection.observedValue,

    expectedValue: detection.expectedValue,

    deviation: detection.deviation,

    severity: detection.severity,

    confidence: detection.confidence,

    contributingFactors: [
      {
        type: "Z_SCORE",
        value: detection.zScore,
      },
    ],
  });

  return {
    aiRun,
    anomaly,
    detection,
  };
};

export const getAnomalies = async ({
  organisationId,
  page = 1,
  limit = 20,
  status,
  severity,
  metric,
}) => {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const [anomalies, total] = await Promise.all([
    AnomalyEvent.findAll(organisationId, {
      limit: safeLimit,
      offset,
      status,
      severity,
      metric,
    }),
    AnomalyEvent.count(organisationId, { status, severity, metric }),
  ]);

  return {
    data: anomalies,
    meta: {
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
      },
    },
  };
};

export const getAnomalyById = async ({ id, organisationId }) => {
  const anomaly = await AnomalyEvent.findById(id, organisationId);

  if (!anomaly) {
    const error = new Error("Anomaly event not found");
    error.statusCode = 404;
    throw error;
  }

  return anomaly;
};

export const detectAnomalies = async ({
  organisationId,
  requestedBy,
  metric,
  entityType,
  entityId,
  historicalValues,
  observedValue,
}) => {
  return detectAndStoreAnomaly({
    organisationId,
    userId: requestedBy,
    metric,
    entityType,
    entityId,
    historicalValues,
    observedValue,
  });
};

export const getRiskDrillDown = async ({ id, organisationId }) => {
  const anomaly = await getAnomalyById({ id, organisationId });

  return {
    anomaly,
    riskFactors: anomaly.contributing_factors || [],
    suggestedActions: [
      "Verify sensor calibration and sample collection protocol",
      "Inspect storage temperature trends for the affected unit",
      "Initiate secondary quality test if deviation exceeds 15%",
    ],
  };
};

export default {
  detectStatisticalAnomaly,
  detectAndStoreAnomaly,
  getAnomalies,
  getAnomalyById,
  detectAnomalies,
  getRiskDrillDown,
};
