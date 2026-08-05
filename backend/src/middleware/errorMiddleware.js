import ApiError from "../utils/ApiError.js";

export const notFoundHandler = (req, res, next) => {
  next(
    new ApiError(
      404,

      `Route ${req.method} ${req.originalUrl} was not found`,

      [],

      "ROUTE_NOT_FOUND",
    ),
  );
};

const handleDatabaseError = (error) => {
  switch (error.code) {
    case "23505":
      return new ApiError(
        409,
        "A record with the same unique value already exists",
        [],
        "DUPLICATE_RECORD",
      );

    case "23503":
      return new ApiError(
        400,
        "A referenced record does not exist",
        [],
        "FOREIGN_KEY_VIOLATION",
      );

    case "23502":
      return new ApiError(
        400,
        "A required database value is missing",
        [],
        "NOT_NULL_VIOLATION",
      );

    case "22P02":
      return new ApiError(
        400,
        "Invalid identifier or data format",
        [],
        "INVALID_DATA_FORMAT",
      );

    case "40001":
      return new ApiError(
        409,
        "The record changed while the request was being processed. Please retry.",
        [],
        "CONCURRENT_UPDATE",
      );

    default:
      return error;
  }
};

export const errorHandler = (error, req, res, next) => {
  let normalizedError = handleDatabaseError(error);

  if (normalizedError.name === "JsonWebTokenError") {
    normalizedError = new ApiError(
      401,
      "Invalid authentication token",
      [],
      "INVALID_AUTH_TOKEN",
    );
  }

  if (normalizedError.name === "TokenExpiredError") {
    normalizedError = new ApiError(
      401,
      "Authentication token has expired",
      [],
      "AUTH_TOKEN_EXPIRED",
    );
  }

  const statusCode = normalizedError.statusCode || 500;

  const code = normalizedError.code || "INTERNAL_SERVER_ERROR";

  const message =
    statusCode >= 500
      ? "An unexpected server error occurred"
      : normalizedError.message;

  const response = {
    success: false,

    error: {
      code,
      message,
    },
  };

  if (
    Array.isArray(normalizedError.errors) &&
    normalizedError.errors.length > 0
  ) {
    response.error.details = normalizedError.errors;
  }

  if (process.env.NODE_ENV === "development") {
    response.error.debug = {
      originalMessage: normalizedError.message,

      stack: normalizedError.stack,
    };
  }

  console.error({
    timestamp: new Date().toISOString(),

    statusCode,

    code,

    method: req.method,

    path: req.originalUrl,

    userId: req.user?.id || null,

    organisationId: req.user?.organisationId || null,

    message: normalizedError.message,
  });

  return res.status(statusCode).json(response);
};
