import axiosClient from "./axiosClient";

export const getTasks = async (params = {}) => {
  const response = await axiosClient.get("/tasks", {
    params,
  });

  return response.data;
};

export const getTaskById = async (id) => {
  const response = await axiosClient.get(`/tasks/${id}`);

  return response.data;
};

export const getTaskTimeline = async (id) => {
  const response = await axiosClient.get(`/tasks/${id}/timeline`);

  return response.data;
};

export const createTask = async (data, idempotencyKey) => {
  const response = await axiosClient.post("/tasks", data, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await axiosClient.put(`/tasks/${id}`, data);

  return response.data;
};

export const assignTask = async (id, data, idempotencyKey) => {
  const response = await axiosClient.post(`/tasks/${id}/assign`, data, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};

export const escalateTask = async (id, data, idempotencyKey) => {
  const response = await axiosClient.post(`/tasks/${id}/escalate`, data, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};

export const closeTask = async (id, data, idempotencyKey) => {
  const response = await axiosClient.post(`/tasks/${id}/close`, data, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });

  return response.data;
};
