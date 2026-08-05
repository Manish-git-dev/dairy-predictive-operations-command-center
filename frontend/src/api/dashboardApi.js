// API functions for dashboard.
import axiosClient from "./axiosClient";

export const getDashboard = async (params = {}) => {
  const response = await axiosClient.get("/dashboard", {
    params,
  });

  return response.data;
};

export const getKPIs = async (params = {}) => {
  const response = await axiosClient.get("/dashboard/kpis", {
    params,
  });

  return response.data;
};

export const getKPITrends = async (params = {}) => {
  const response = await axiosClient.get("/dashboard/trends", {
    params,
  });

  return response.data;
};

export const getCommandCentreSummary = async (params = {}) => {
  const response = await axiosClient.get("/dashboard/command-centre", {
    params,
  });

  return response.data;
};

export default {
  getDashboard,
  getKPIs,
  getKPITrends,
  getCommandCentreSummary,
};
