import env from "./env.js";

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const configuredLevel = LOG_LEVELS[env.logLevel] ?? LOG_LEVELS.info;

const shouldLog = (level) => {
  return LOG_LEVELS[level] <= configuredLevel;
};

const createLogEntry = (level, message, metadata = {}) => {
  return {
    timestamp: new Date().toISOString(),
    level,
    service: "dairy-operations-backend",
    environment: env.nodeEnv,
    message,
    ...metadata,
  };
};

const write = (level, message, metadata = {}) => {
  if (!shouldLog(level)) {
    return;
  }

  const entry = createLogEntry(level, message, metadata);

  const output = JSON.stringify(entry);

  switch (level) {
    case "error":
      console.error(output);
      break;

    case "warn":
      console.warn(output);
      break;

    case "debug":
      console.debug(output);
      break;

    default:
      console.log(output);
  }
};

const logger = {
  error(message, metadata = {}) {
    write("error", message, metadata);
  },

  warn(message, metadata = {}) {
    write("warn", message, metadata);
  },

  info(message, metadata = {}) {
    write("info", message, metadata);
  },

  debug(message, metadata = {}) {
    write("debug", message, metadata);
  },
};

export default logger;
