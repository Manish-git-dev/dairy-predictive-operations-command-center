import express from "express";

import {
  login,
  refreshToken,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  changePassword,
} from "../controllers/authController.js";

import { authenticate } from "../middleware/authMiddleware.js";

import {
  authLimiter,
  passwordResetLimiter,
} from "../middleware/rateLimitMiddleware.js";

import {
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "../validators/authValidator.js";

const router = express.Router();

const validate = (schema) => {
  return (req, res, next) => {
    try {
      const result = schema.safeParse(req.body);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed",
            details: result.error.issues.map((issue) => ({
              field: issue.path.join("."),
              message: issue.message,
            })),
          },
        });
      }

      req.body = result.data;

      next();
    } catch (error) {
      next(error);
    }
  };
};

router.post("/login", authLimiter, validate(loginSchema), login);

router.post(
  "/refresh",
  authLimiter,
  validate(refreshTokenSchema),
  refreshToken,
);

router.post(
  "/forgot-password",
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);

router.post(
  "/reset-password",
  passwordResetLimiter,
  validate(resetPasswordSchema),
  resetPassword,
);

router.post("/logout", authenticate, logout);

router.get("/me", authenticate, getCurrentUser);

router.put(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  changePassword,
);

export default router;
