import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "./constants.js";

export const getPagination = (query = {}) => {
  let page = Number.parseInt(query.page, 10);

  let limit = Number.parseInt(query.limit, 10);

  if (Number.isNaN(page) || page < 1) {
    page = DEFAULT_PAGE;
  }

  if (Number.isNaN(limit) || limit < 1) {
    limit = DEFAULT_PAGE_SIZE;
  }

  if (limit > MAX_PAGE_SIZE) {
    limit = MAX_PAGE_SIZE;
  }

  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
  };
};

export const createPaginationMeta = ({ page, limit, total }) => {
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,

    hasNextPage: totalPages > 0 && page < totalPages,

    hasPreviousPage: page > 1 && totalPages > 0,
  };
};

export const buildPaginatedResult = ({ rows, total, page, limit }) => {
  return {
    data: rows,

    pagination: createPaginationMeta({
      page,
      limit,
      total,
    }),
  };
};
