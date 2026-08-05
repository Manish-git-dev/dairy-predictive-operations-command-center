// AI service placeholder.
import ForecastSeries from "../../models/ForecastSeries.js";
import ModelVersion from "../../models/ModelVersion.js";

export const calculateMAE = (predictions) => {
  if (!predictions.length) {
    return null;
  }

  const total = predictions.reduce(
    (sum, item) =>
      sum + Math.abs(Number(item.actualValue) - Number(item.predictedValue)),
    0,
  );

  return total / predictions.length;
};

export const calculateMAPE = (predictions) => {
  const usable = predictions.filter((item) => Number(item.actualValue) !== 0);

  if (!usable.length) {
    return null;
  }

  const total = usable.reduce(
    (sum, item) =>
      sum +
      Math.abs(
        (Number(item.actualValue) - Number(item.predictedValue)) /
          Number(item.actualValue),
      ),
    0,
  );

  return (total / usable.length) * 100;
};

export const evaluatePredictions = (predictions) => {
  const mae = calculateMAE(predictions);

  const mape = calculateMAPE(predictions);

  return {
    sampleSize: predictions.length,

    mae: mae === null ? null : Number(mae.toFixed(3)),

    mape: mape === null ? null : Number(mape.toFixed(2)),
  };
};

export const evaluateModel = async ({ modelType, predictions }) => {
  const model = await ModelVersion.findActive(modelType);

  if (!model) {
    throw new Error("No active model found");
  }

  const metrics = evaluatePredictions(predictions);

  const thresholds = model.acceptance_thresholds || {};

  const accepted =
    thresholds.maxMape == null ||
    metrics.mape == null ||
    metrics.mape <= thresholds.maxMape;

  return {
    modelId: model.id,
    modelVersion: model.version,
    metrics,
    accepted,
  };
};

export default {
  calculateMAE,
  calculateMAPE,
  evaluatePredictions,
  evaluateModel,
};
