// API functions for auth.
import axiosClient from "./axiosClient";

export const login = async (credentials) => {
  const response = await axiosClient.post("/auth/login", credentials);

  return response.data;
};

export const getCurrentUser = async () => {
  const response = await axiosClient.get("/auth/me");

  return response.data;
};

export const refreshToken = async (refreshTokenValue) => {
  const response = await axiosClient.post("/auth/refresh", {
    refreshToken: refreshTokenValue,
  });

  return response.data;
};

export const logout = async (refreshTokenValue) => {
  const response = await axiosClient.post("/auth/logout", {
    refreshToken: refreshTokenValue,
  });

  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await axiosClient.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

export const resetPassword = async ({ token, password }) => {
  const response = await axiosClient.post("/auth/reset-password", {
    token,
    password,
  });

  return response.data;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const response = await axiosClient.put("/auth/change-password", {
    currentPassword,
    newPassword,
  });

  return response.data;
};
