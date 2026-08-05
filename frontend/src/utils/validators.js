// Utility placeholder.
export const isRequired = (value) => {
  if (value === null || value === undefined) {
    return false;
  }

  return String(value).trim().length > 0;
};

export const isValidEmail = (email) => {
  if (!isRequired(email)) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!isRequired(email)) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address";
  }

  if (!isRequired(password)) {
    errors.password = "Password is required";
  }

  return errors;
};

export const validatePassword = (password) => {
  if (!isRequired(password)) {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters";
  }

  return null;
};
