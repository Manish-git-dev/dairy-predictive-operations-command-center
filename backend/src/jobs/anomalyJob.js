import * as anomalyService from "../services/ai/anomalyService.js";
import * as thresholdService from "../services/thresholdService.js";

let running = false;

export const runAnomalyJob = async () => {
  if (running) {
    console.warn("[AnomalyJob] Previous execution is still running.");
    return;
  }

  running = true;

  const startedAt = new Date();

  console.log(`[AnomalyJob] Started at ${startedAt.toISOString()}`);

  try {
    const anomalies = await anomalyService.runScheduledDetection();

    const thresholdResults =
      await thresholdService.evaluateDetectedAnomalies(anomalies);

    const result = {
      anomaliesDetected: anomalies?.length ?? 0,
      alertsCreated: thresholdResults?.alertsCreated ?? 0,
      tasksCreated: thresholdResults?.tasksCreated ?? 0,
      completedAt: new Date().toISOString(),
    };

    console.log("[AnomalyJob] Completed.", result);

    return result;
  } catch (error) {
    console.error("[AnomalyJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startAnomalyJob = (intervalMinutes = 30) => {
  const intervalMs = intervalMinutes * 60 * 1000;

  runAnomalyJob().catch(() => {});

  return setInterval(() => {
    runAnomalyJob().catch(() => {});
  }, intervalMs);
};
