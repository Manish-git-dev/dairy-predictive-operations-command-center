// Utility placeholder.
const EMPTY_VALUE = "—";

export const formatDate = (value) => {
  if (!value) {
    return EMPTY_VALUE;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(date);
};

export const formatDateTime = (value) => {
  if (!value) {
    return EMPTY_VALUE;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const formatNumber = (value, options = {}) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return EMPTY_VALUE;
  }

  return new Intl.NumberFormat("en-IN", options).format(number);
};

export const formatPercentage = (value, digits = 1) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return EMPTY_VALUE;
  }

  return `${number.toFixed(digits)}%`;
};

export const formatCurrency = (value, currency = "INR") => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return EMPTY_VALUE;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(number);
};

export const formatLabel = (value) => {
  if (!value) {
    return EMPTY_VALUE;
  }

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};
