import * as anomalyService from "../services/ai/anomalyService.js";
import * as explanationService from "../services/ai/explanationService.js";
import * as approvalService from "../services/approvalService.js";
import { sendSuccess } from "../utils/responseHelpers.js";

export const getAnomalies = async (req, res, next) => {
  try {
    const result = await anomalyService.getAnomalies({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Anomalies retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAnomalyById = async (req, res, next) => {
  try {
    const anomaly = await anomalyService.getAnomalyById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Anomaly retrieved successfully",
      data: anomaly,
    });
  } catch (error) {
    next(error);
  }
};

export const detectAnomalies = async (req, res, next) => {
  try {
    const result = await anomalyService.detectAnomalies({
      ...req.body,
      organisationId: req.user.organisationId,
      requestedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "Anomaly detection completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const explainAnomaly = async (req, res, next) => {
  try {
    const anomaly = await anomalyService.getAnomalyById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    const explanation = await explanationService.explainAnomaly(anomaly);

    return sendSuccess(res, {
      message: "Anomaly explanation generated successfully",
      data: explanation,
    });
  } catch (error) {
    next(error);
  }
};

export const reviewAIOutput = async (req, res, next) => {
  try {
    const result = await approvalService.reviewAIOutput({
      aiRunId: req.params.id,
      decision: req.body.decision,
      reason: req.body.reason,
      correctedValue: req.body.correctedValue,
      notes: req.body.notes,
      reviewerId: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: `AI output ${req.body.decision.toLowerCase()} successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRiskDrillDown = async (req, res, next) => {
  try {
    const result = await anomalyService.getRiskDrillDown({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Risk drill-down retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
