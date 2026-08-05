import axiosClient from "./axiosClient";

export const getReports = async (params = {}) => {
  const response = await axiosClient.get("/reports", {
    params,
  });

  return response.data;
};

export const getReportById = async (reportId) => {
  const response = await axiosClient.get(
    `/reports/${reportId}`,
  );

  return response.data;
};

export const getReportHistory = async (params = {}) => {
  const response = await axiosClient.get(
    "/reports/history",
    {
      params,
    },
  );

  return response.data;
};

export const generateReport = async (data) => {
  const response = await axiosClient.post(
    "/reports/generate",
    data,
    {
      headers: {
        "Idempotency-Key": crypto.randomUUID(),
      },
    },
  );

  return response.data;
};

export default {
  getReports,
  getReportById,
  getReportHistory,
  generateReport,
};
