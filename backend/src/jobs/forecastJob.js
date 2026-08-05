import * as forecastingService from "../services/ai/forecastingService.js";

let running = false;

export const runForecastJob = async () => {
  if (running) {
    console.warn("[ForecastJob] Previous execution is still running.");
    return;
  }

  running = true;

  const startedAt = new Date();

  console.log(`[ForecastJob] Started at ${startedAt.toISOString()}`);

  try {
    const result = await forecastingService.refreshScheduledForecasts();

    console.log("[ForecastJob] Completed successfully.", {
      forecastsGenerated: result?.forecastsGenerated ?? 0,
      failures: result?.failures ?? 0,
      durationMs: Date.now() - startedAt.getTime(),
    });

    return result;
  } catch (error) {
    console.error("[ForecastJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startForecastJob = (intervalMinutes = 60) => {
  const intervalMs = intervalMinutes * 60 * 1000;

  runForecastJob().catch(() => {});

  const timer = setInterval(() => {
    runForecastJob().catch(() => {});
  }, intervalMs);

  return timer;
};
