import * as forecastingService from "../services/ai/forecastingService.js";
import * as modelMonitoringService from "../services/ai/modelMonitoringService.js";

let running = false;

export const runPredictionEvaluationJob = async () => {
  if (running) {
    console.warn(
      "[PredictionEvaluationJob] Previous execution is still running.",
    );

    return;
  }

  running = true;

  const startedAt = new Date();

  try {
    console.log(
      `[PredictionEvaluationJob] Started at ${startedAt.toISOString()}`,
    );

    const predictions =
      await forecastingService.getPredictionsReadyForEvaluation();

    let evaluated = 0;
    let failed = 0;

    for (const prediction of predictions) {
      try {
        const comparison =
          await forecastingService.evaluatePrediction(prediction);

        await modelMonitoringService.recordEvaluation({
          prediction,
          comparison,
        });

        evaluated += 1;
      } catch (error) {
        failed += 1;

        console.error(
          `[PredictionEvaluationJob] Failed to evaluate prediction ${prediction.id}:`,
          error.message,
        );
      }
    }

    const metrics = await modelMonitoringService.recalculateModelMetrics();

    const drift = await modelMonitoringService.detectModelDrift();

    const result = {
      evaluated,
      failed,
      metrics,
      drift,
      completedAt: new Date().toISOString(),
    };

    console.log("[PredictionEvaluationJob] Completed.", result);

    return result;
  } catch (error) {
    console.error("[PredictionEvaluationJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startPredictionEvaluationJob = (intervalHours = 6) => {
  const intervalMs = intervalHours * 60 * 60 * 1000;

  return setInterval(() => {
    runPredictionEvaluationJob().catch(() => {});
  }, intervalMs);
};
