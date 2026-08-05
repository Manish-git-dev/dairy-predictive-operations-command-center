// Frontend service placeholder.
import * as authApi from "../api/authApi";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "dairyUser";

const saveTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

const saveUser = (user) => {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

export const login = async ({ email, password }) => {
  const response = await authApi.login({
    email,
    password,
  });

  const authData = response.data;

  if (!authData?.accessToken || !authData?.refreshToken) {
    throw new Error("Authentication tokens were not returned by the server");
  }

  saveTokens({
    accessToken: authData.accessToken,
    refreshToken: authData.refreshToken,
  });

  saveUser(authData.user);

  return authData;
};

export const fetchCurrentUser = async () => {
  const response = await authApi.getCurrentUser();

  const user = response.data;

  saveUser(user);

  return user;
};

export const refreshAccessToken = async () => {
  const currentRefreshToken = getRefreshToken();

  if (!currentRefreshToken) {
    throw new Error("Refresh token is unavailable");
  }

  const response = await authApi.refreshToken(currentRefreshToken);

  const newAccessToken = response.data?.accessToken;

  if (!newAccessToken) {
    throw new Error("Access token was not returned by the server");
  }

  localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken);

  return newAccessToken;
};

export const logout = async () => {
  const refreshToken = getRefreshToken();

  try {
    if (getAccessToken()) {
      await authApi.logout(refreshToken);
    }
  } finally {
    clearAuth();
  }
};

export const clearAuth = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = () => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const getStoredUser = () => {
  const storedUser = localStorage.getItem(USER_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem(USER_KEY);

    return null;
  }
};

export const isAuthenticated = () => {
  return Boolean(getAccessToken());
};
