import rateLimit from "express-rate-limit";

const createRateLimitResponse = (code, message) => ({
  success: false,

  error: {
    code,
    message,
  },
});

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 300,

  standardHeaders: true,

  legacyHeaders: false,

  message: createRateLimitResponse(
    "RATE_LIMIT_EXCEEDED",
    "Too many requests. Please try again later.",
  ),
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 10,

  standardHeaders: true,

  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: createRateLimitResponse(
    "AUTH_RATE_LIMIT_EXCEEDED",
    "Too many authentication attempts. Please try again later.",
  ),
});

export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: createRateLimitResponse(
    "PASSWORD_RESET_RATE_LIMIT_EXCEEDED",
    "Too many password reset requests. Please try again later.",
  ),
});

export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,

  max: 30,

  standardHeaders: true,

  legacyHeaders: false,

  message: createRateLimitResponse(
    "AI_RATE_LIMIT_EXCEEDED",
    "Too many AI requests. Please try again shortly.",
  ),
});

export const exportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 20,

  standardHeaders: true,

  legacyHeaders: false,

  message: createRateLimitResponse(
    "EXPORT_RATE_LIMIT_EXCEEDED",
    "Too many export requests. Please try again later.",
  ),
});
