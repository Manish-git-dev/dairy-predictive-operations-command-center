import pg from "pg";
import env from "./env.js";

const { Pool } = pg;

const poolConfig = env.database.url
  ? {
      connectionString: env.database.url,
    }
  : {
      host: env.database.host,
      port: env.database.port,
      database: env.database.name,
      user: env.database.user,
      password: env.database.password,
    };

if (env.nodeEnv === "production") {
  poolConfig.ssl = {
    rejectUnauthorized: false,
  };
}

const pool = new Pool({
  ...poolConfig,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("connect", () => {
  console.log("PostgreSQL client connected");
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL connection error:", error);
});

export const query = async (text, params = []) => {
  const startTime = Date.now();

  try {
    const result = await pool.query(text, params);

    if (env.nodeEnv === "development") {
      const duration = Date.now() - startTime;

      console.log(`Database query completed in ${duration}ms`);
    }

    return result;
  } catch (error) {
    console.error("Database query failed:", {
      message: error.message,
      code: error.code,
    });

    throw error;
  }
};

export const getClient = async () => {
  return pool.connect();
};

export const testDatabaseConnection = async () => {
  try {
    const result = await pool.query("SELECT NOW() AS current_time");

    console.log("Database connection successful:", result.rows[0].current_time);

    return true;
  } catch (error) {
    console.error("Unable to connect to PostgreSQL:", error.message);

    return false;
  }
};

export const closeDatabaseConnection = async () => {
  try {
    await pool.end();

    console.log("PostgreSQL connection pool closed");
  } catch (error) {
    console.error("Error closing PostgreSQL connection:", error.message);
  }
};

export default pool;
