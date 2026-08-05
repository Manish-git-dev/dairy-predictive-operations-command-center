import { createPaginationMeta } from "./pagination.js";

export const sendSuccess = (
  res,
  {
    statusCode = 200,
    message = "Request completed successfully",
    data = null,
    meta = undefined,
  } = {},
) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

export const sendCreated = (
  res,
  data,
  message = "Resource created successfully",
) => {
  return sendSuccess(res, {
    statusCode: 201,
    message,
    data,
  });
};

export const sendNoContent = (res) => {
  return res.status(204).send();
};

export const sendPaginated = (
  res,
  { data, page, limit, total, message = "Records retrieved successfully" },
) => {
  const pagination = createPaginationMeta({
    page,
    limit,
    total,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message,
    data,
    meta: {
      pagination,
    },
  });
};

export const sendError = (
  res,
  {
    statusCode = 500,
    code = "INTERNAL_SERVER_ERROR",
    message = "Something went wrong",
    details = undefined,
  },
) => {
  const response = {
    success: false,

    error: {
      code,
      message,
    },
  };

  if (details !== undefined) {
    response.error.details = details;
  }

  return res.status(statusCode).json(response);
};
