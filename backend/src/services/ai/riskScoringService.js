// AI service placeholder.
import RiskScore from "../../models/RiskScore.js";

const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

const getRiskLevel = (score) => {
  if (score >= 80) {
    return "CRITICAL";
  }

  if (score >= 60) {
    return "HIGH";
  }

  if (score >= 30) {
    return "MEDIUM";
  }

  return "LOW";
};

export const calculateRiskScore = ({
  anomalySeverity = 0,
  slaBreachProbability = 0,
  qualityRisk = 0,
  spoilageRisk = 0,
  capacityRisk = 0,
}) => {
  const components = {
    anomaly: clamp(Number(anomalySeverity), 0, 100) * 0.25,

    sla: clamp(Number(slaBreachProbability), 0, 100) * 0.2,

    quality: clamp(Number(qualityRisk), 0, 100) * 0.25,

    spoilage: clamp(Number(spoilageRisk), 0, 100) * 0.2,

    capacity: clamp(Number(capacityRisk), 0, 100) * 0.1,
  };

  const score = Object.values(components).reduce(
    (total, value) => total + value,
    0,
  );

  return {
    score: Number(score.toFixed(2)),

    riskLevel: getRiskLevel(score),

    components,
  };
};

export const createRiskAssessment = async ({
  organisationId,
  entityType,
  entityId,
  riskType,
  inputs,
}) => {
  const result = calculateRiskScore(inputs);

  return RiskScore.create({
    organisationId,
    entityType,
    entityId,
    riskType,

    score: result.score,

    riskLevel: result.riskLevel,

    confidence: 0.8,

    factors: result.components,
  });
};

export default {
  calculateRiskScore,
  createRiskAssessment,
};
