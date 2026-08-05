// Controller placeholder.
import * as authService from "../services/authService.js";
import { sendSuccess } from "../utils/responseHelpers.js";

export const login = async (req, res, next) => {
  try {
    const result = await authService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    return sendSuccess(res, {
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const result = await authService.refreshAccessToken(req.body.refreshToken);

    return sendSuccess(res, {
      message: "Access token refreshed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout({
      userId: req.user.id,
      refreshToken: req.body?.refreshToken,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    return sendSuccess(res, {
      message: "Logout successful",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);

    return sendSuccess(res, {
      message: "Current user retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    await authService.requestPasswordReset(req.body.email);

    return sendSuccess(res, {
      message:
        "If an account exists for this email, password reset instructions will be sent.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    await authService.resetPassword({
      token: req.body.token,
      password: req.body.password,
    });

    return sendSuccess(res, {
      message: "Password reset successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword({
      userId: req.user.id,
      currentPassword: req.body.currentPassword,
      newPassword: req.body.newPassword,
    });

    return sendSuccess(res, {
      message: "Password changed successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
