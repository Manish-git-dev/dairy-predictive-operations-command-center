import "dotenv/config";

import app from "./app.js";
import env from "./config/env.js";
import logger from "./config/logger.js";

import {
  testDatabaseConnection,
  closeDatabaseConnection,
} from "./config/database.js";

let server = null;

const startServer = async () => {
  try {
    const databaseConnected = await testDatabaseConnection();

    if (!databaseConnected) {
      throw new Error("Database connection test failed");
    }

    server = app.listen(env.port, () => {
      logger.info("API server started", {
        port: env.port,
        environment: env.nodeEnv,
        apiBaseUrl: `/api/${env.apiVersion}`,
      });

      console.log(
        `Dairy Operations API running on http://localhost:${env.port}`,
      );
    });
  } catch (error) {
    logger.error("Unable to start API server", {
      message: error.message,
    });

    await closeDatabaseConnection();

    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info("Server shutdown requested", {
    signal,
  });

  if (!server) {
    await closeDatabaseConnection();
    process.exit(0);
  }

  server.close(async () => {
    logger.info("HTTP server closed successfully");

    await closeDatabaseConnection();

    process.exit(0);
  });
};

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    message: error.message,
    stack: error.stack,
  });

  process.exit(1);
});

await startServer();
