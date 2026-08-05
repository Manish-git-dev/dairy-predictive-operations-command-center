import * as reportService from "../services/reports/reportService.js";
import * as exportService from "../services/reports/exportService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const getReports = async (req, res, next) => {
  try {
    const result = await reportService.getReports({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Reports retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const generateReport = async (req, res, next) => {
  try {
    const report = await reportService.generateReport({
      ...req.body,
      organisationId: req.user.organisationId,
      requestedBy: req.user.id,
    });

    return sendCreated(res, report, "Report generation started successfully");
  } catch (error) {
    next(error);
  }
};

export const getReportById = async (req, res, next) => {
  try {
    const report = await reportService.getReportById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Report retrieved successfully",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const exportReport = async (req, res, next) => {
  try {
    const result = await exportService.exportReport({
      reportId: req.params.id,
      format: req.query.format,
      organisationId: req.user.organisationId,
      requestedBy: req.user.id,
    });

    res.setHeader("Content-Type", result.contentType);

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${result.fileName}"`,
    );

    return res.send(result.buffer);
  } catch (error) {
    next(error);
  }
};

export const scheduleReport = async (req, res, next) => {
  try {
    const schedule = await reportService.scheduleReport({
      ...req.body,
      organisationId: req.user.organisationId,
      createdBy: req.user.id,
    });

    return sendCreated(res, schedule, "Report schedule created successfully");
  } catch (error) {
    next(error);
  }
};

export const getReportHistory = async (req, res, next) => {
  try {
    const history = await reportService.getReportHistory({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Report history retrieved successfully",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
