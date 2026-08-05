import * as kpiService from "../services/kpiService.js";
import * as workflowService from "../services/workflowService.js";
import * as resourceService from "../services/resourceService.js";
import { sendSuccess } from "../utils/responseHelpers.js";

export const getDashboard = async (req, res, next) => {
  try {
    const organisationId = req.user.organisationId;

    const filters = {
      ...req.query,
      organisationId,
    };

    const [kpis, trends, workflowSummary, riskSummary, resourceSummary] =
      await Promise.all([
        kpiService.getDashboardKPIs(filters),
        kpiService.getKPITrends(filters),
        workflowService.getWorkflowSummary(filters),
        workflowService.getRiskSummary(filters),
        resourceService.getResourceSummary(filters),
      ]);

    return sendSuccess(res, {
      message: "Dashboard retrieved successfully",
      data: {
        kpis,
        trends,
        workflowSummary,
        riskSummary,
        resourceSummary,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getKPIs = async (req, res, next) => {
  try {
    const data = await kpiService.getDashboardKPIs({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "KPI data retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getKPITrends = async (req, res, next) => {
  try {
    const data = await kpiService.getKPITrends({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "KPI trends retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getCommandCentreSummary = async (req, res, next) => {
  try {
    const data = await kpiService.getCommandCentreSummary({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Command centre summary retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
