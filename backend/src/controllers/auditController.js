import * as auditService from "../services/auditService.js";
import { sendSuccess } from "../utils/responseHelpers.js";

export const getAuditLogs = async (req, res, next) => {
  try {
    const result = await auditService.getAuditLogs({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Audit logs retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogById = async (req, res, next) => {
  try {
    const log = await auditService.getAuditLogById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Audit log retrieved successfully",
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

export const getEntityHistory = async (req, res, next) => {
  try {
    const history = await auditService.getEntityHistory({
      entityType: req.params.entityType,
      entityId: req.params.entityId,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Entity audit history retrieved successfully",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditSummary = async (req, res, next) => {
  try {
    const summary = await auditService.getAuditSummary({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Audit summary retrieved successfully",
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};
