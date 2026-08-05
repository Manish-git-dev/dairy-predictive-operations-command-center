// API functions for workflow.
import axiosClient from "./axiosClient";

export const getWorkflows = async (params = {}) => {
  const response = await axiosClient.get("/workflows", {
    params,
  });

  return response.data;
};

export const getWorkflowSummary = async () => {
  const response = await axiosClient.get("/workflows/summary");

  return response.data;
};

export const getWorkflowById = async (id) => {
  const response = await axiosClient.get(`/workflows/${id}`);

  return response.data;
};

export const getWorkflowHistory = async (id) => {
  const response = await axiosClient.get(`/workflows/${id}/history`);

  return response.data;
};

export const createWorkflow = async (data, idempotencyKey) => {
  const response = await axiosClient.post("/workflows", data, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};

export const updateWorkflow = async (id, data) => {
  const response = await axiosClient.put(`/workflows/${id}`, data);

  return response.data;
};
