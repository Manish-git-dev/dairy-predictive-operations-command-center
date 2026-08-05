import axiosClient from "./axiosClient";

const idempotencyHeaders = () => ({
  "Idempotency-Key": crypto.randomUUID(),
});

// ========================
// Forecast APIs
// ========================

export const getForecasts = async (params = {}) => {
  const response = await axiosClient.get("/forecasts", {
    params,
  });

  return response.data;
};

export const getForecastById = async (id) => {
  const response = await axiosClient.get(
    `/forecasts/${id}`,
  );

  return response.data;
};

export const getCapacityForecast = async (params = {}) => {
  const response = await axiosClient.get(
    "/forecasts/capacity",
    {
      params,
    },
  );

  return response.data;
};

export const generateForecast = async (data) => {
  const response = await axiosClient.post(
    "/forecasts",
    data,
    {
      headers: idempotencyHeaders(),
    },
  );

  return response.data;
};

export const getForecastExplanation = async (id) => {
  const response = await axiosClient.get(
    `/forecasts/${id}/explanation`,
  );

  return response.data;
};

export const getForecastComparison = async (id) => {
  const response = await axiosClient.get(
    `/forecasts/${id}/comparison`,
  );

  return response.data;
};

// ========================
// Anomaly APIs
// ========================

export const getAnomalies = async (params = {}) => {
  const response = await axiosClient.get("/anomalies", {
    params,
  });

  return response.data;
};

export const getAnomalyById = async (id) => {
  const response = await axiosClient.get(
    `/anomalies/${id}`,
  );

  return response.data;
};

export const detectAnomalies = async (data) => {
  const response = await axiosClient.post(
    "/anomalies/detect",
    data,
    {
      headers: idempotencyHeaders(),
    },
  );

  return response.data;
};

export const getAnomalyExplanation = async (id) => {
  const response = await axiosClient.get(
    `/anomalies/${id}/explanation`,
  );

  return response.data;
};

export const getAnomalyRisk = async (id) => {
  const response = await axiosClient.get(
    `/anomalies/${id}/risk`,
  );

  return response.data;
};

export const reviewAIOutput = async (id, data) => {
  const response = await axiosClient.post(
    `/anomalies/${id}/review`,
    data,
    {
      headers: idempotencyHeaders(),
    },
  );

  return response.data;
};
