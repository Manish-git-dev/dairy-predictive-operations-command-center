import dotenv from "dotenv";

dotenv.config();

const getRequiredEnv = (name) => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

const getNumberEnv = (name, defaultValue) => {
  const value = process.env[name];

  if (!value) {
    return defaultValue;
  }

  const parsedValue = Number(value);

  if (Number.isNaN(parsedValue)) {
    throw new Error(`Environment variable ${name} must be a valid number`);
  }

  return parsedValue;
};

const getBooleanEnv = (name, defaultValue = false) => {
  const value = process.env[name];

  if (value === undefined) {
    return defaultValue;
  }

  return value.toLowerCase() === "true";
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",

  port: getNumberEnv("PORT", 5000),

  apiVersion: process.env.API_VERSION || "v1",

  appName: process.env.APP_NAME || "Dairy Predictive Operations Command Center",

  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",

  database: {
    host: process.env.DB_HOST || "localhost",

    port: getNumberEnv("DB_PORT", 5432),

    name: process.env.DB_NAME || "dairy_operations",

    user: process.env.DB_USER || "postgres",

    password: process.env.DB_PASSWORD || "",

    url: process.env.DATABASE_URL || null,
  },

  jwt: {
    secret: process.env.JWT_SECRET || "development-secret-change-me",

    expiresIn: process.env.JWT_EXPIRES_IN || "1h",

    refreshSecret:
      process.env.JWT_REFRESH_SECRET || "development-refresh-secret-change-me",

    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },

  bcryptSaltRounds: getNumberEnv("BCRYPT_SALT_ROUNDS", 12),

  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",

    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  },

  rateLimit: {
    windowMs: getNumberEnv("RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000),

    maxRequests: getNumberEnv("RATE_LIMIT_MAX_REQUESTS", 100),
  },

  uploads: {
    maxFileSizeMb: getNumberEnv("MAX_FILE_SIZE_MB", 10),

    directory: process.env.UPLOAD_DIRECTORY || "uploads",
  },

  ai: {
    minimumConfidence: getNumberEnv("AI_MIN_CONFIDENCE", 0.7),

    reviewRequired: getBooleanEnv("AI_REVIEW_REQUIRED", true),
  },

  forecasting: {
    refreshMinutes: getNumberEnv("FORECAST_REFRESH_MINUTES", 60),
  },

  anomalyDetection: {
    refreshMinutes: getNumberEnv("ANOMALY_REFRESH_MINUTES", 30),
  },

  logLevel: process.env.LOG_LEVEL || "info",
};

if (env.nodeEnv === "production") {
  getRequiredEnv("JWT_SECRET");
  getRequiredEnv("JWT_REFRESH_SECRET");
  getRequiredEnv("GEMINI_API_KEY");

  if (!process.env.DATABASE_URL && !process.env.DB_PASSWORD) {
    throw new Error("Production database configuration is missing.");
  }
}

export default env;
