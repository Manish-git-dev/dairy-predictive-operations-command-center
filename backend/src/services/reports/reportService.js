import Report from "../../models/Report.js";
import KPISnapshot from "../../models/KPISnapshot.js";

export const getReports = async ({
  organisationId,
  reportType,
  status,
  page = 1,
  limit = 20,
}) => {
  const safePage = Math.max(Number(page) || 1, 1);

  const safeLimit = Math.min(
    Math.max(Number(limit) || 20, 1),
    100,
  );

  const offset =
    (safePage - 1) * safeLimit;

  const [data, total] = await Promise.all([
    Report.findAll({
      organisationId,
      reportType,
      status,
      limit: safeLimit,
      offset,
    }),

    Report.count({
      organisationId,
      reportType,
      status,
    }),
  ]);

  return {
    data,
    meta: {
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages:
          total === 0
            ? 0
            : Math.ceil(total / safeLimit),
      },
    },
  };
};

export const generateReport = async ({
  organisationId,
  requestedBy,
  name,
  reportType,
  format,
  fromDate,
  toDate,
  filters = {},
}) => {
  return Report.create({
    organisationId,
    name,
    reportType,
    format,
    filters: {
      ...filters,
      fromDate,
      toDate,
    },
    requestedBy,
    status: "PENDING",
  });
};

export const getReportById = async ({
  id,
  organisationId,
}) => {
  const report = await Report.findById(
    id,
    organisationId,
  );

  if (!report) {
    throw new Error("Report not found");
  }

  return report;
};

export const getReportHistory = async ({
  organisationId,
  reportType,
  status,
  page = 1,
  limit = 20,
}) => {
  return getReports({
    organisationId,
    reportType,
    status,
    page,
    limit,
  });
};

export const buildOperationalReport = async ({
  organisationId,
  from,
  to,
}) => {
  const kpis = await KPISnapshot.findRange(
    organisationId,
    from,
    to,
  );

  return {
    generatedAt: new Date().toISOString(),
    organisationId,
    period: {
      from,
      to,
    },
    kpis,
  };
};

export const completeReport = async ({
  reportId,
  storageReference,
}) => {
  return Report.updateStatus(
    reportId,
    "COMPLETED",
    storageReference,
  );
};

export const failReport = async (reportId) => {
  return Report.updateStatus(
    reportId,
    "FAILED",
  );
};

/*
 * Report scheduling requires persistent storage.
 * The current database does not contain a
 * report_schedules table.
 */
export const scheduleReport = async () => {
  const error = new Error(
    "Report scheduling is not configured",
  );

  error.statusCode = 501;

  throw error;
};

// Backward-compatible aliases for older service calls.

export const createReport = async ({
  organisationId,
  userId,
  name,
  reportType,
  format,
  filters = {},
}) => {
  return Report.create({
    organisationId,
    name,
    reportType,
    format,
    filters,
    requestedBy: userId,
    status: "PENDING",
  });
};

export const getReport = async ({
  reportId,
  organisationId,
}) => {
  return getReportById({
    id: reportId,
    organisationId,
  });
};

export default {
  getReports,
  generateReport,
  getReportById,
  getReportHistory,
  scheduleReport,
  createReport,
  getReport,
  buildOperationalReport,
  completeReport,
  failReport,
};
