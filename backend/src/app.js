import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import env from "./config/env.js";
import routes from "./routes/index.js";
import logger from "./config/logger.js";

const app = express();

// Disable Express technology disclosure
app.disable("x-powered-by");

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  }),
);

// Request body parsers
app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// HTTP request logging
if (env.nodeEnv === "development") {
  app.use(morgan("dev"));
}

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: env.appName,
    environment: env.nodeEnv,
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use(`/api/${env.apiVersion}`, routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

// Global error handler
app.use((error, req, res, next) => {
  logger.error("Unhandled application error", {
    message: error.message,
    stack: env.nodeEnv === "development" ? error.stack : undefined,
    method: req.method,
    path: req.originalUrl,
  });

  res.status(error.status || error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
});

export default app;
