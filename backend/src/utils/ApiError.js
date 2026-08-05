class ApiError extends Error {
  constructor(statusCode, message, errors = [], code = "API_ERROR") {
    super(message);

    this.name = "ApiError";
    this.statusCode = statusCode;
    this.message = message;
    this.errors = errors;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
