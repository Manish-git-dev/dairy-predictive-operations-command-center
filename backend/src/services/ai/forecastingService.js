// AI service placeholder.
import ForecastSeries from "../../models/ForecastSeries.js";
import ModelVersion from "../../models/ModelVersion.js";
import AIRun from "../../models/AIRun.js";

const mean = (values) => {
  if (!values.length) return 0;

  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const standardDeviation = (values, average) => {
  if (values.length < 2) return 0;

  const variance =
    values.reduce((sum, value) => sum + Math.pow(value - average, 2), 0) /
    values.length;

  return Math.sqrt(variance);
};

const linearRegression = (values) => {
  const n = values.length;

  if (n < 2) {
    return {
      slope: 0,
      intercept: values[0] || 0,
    };
  }

  const xMean = (n - 1) / 2;
  const yMean = mean(values);

  let numerator = 0;
  let denominator = 0;

  values.forEach((value, index) => {
    numerator += (index - xMean) * (value - yMean);

    denominator += Math.pow(index - xMean, 2);
  });

  const slope = denominator === 0 ? 0 : numerator / denominator;

  return {
    slope,
    intercept: yMean - slope * xMean,
  };
};

export const calculateForecast = (historicalValues, horizon = 7) => {
  if (!Array.isArray(historicalValues) || historicalValues.length < 3) {
    throw new Error("At least three historical observations are required");
  }

  const values = historicalValues.map(Number);

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error("Historical values must be numeric");
  }

  const regression = linearRegression(values);

  const average = mean(values);

  const deviation = standardDeviation(values, average);

  const predictions = [];

  for (let step = 1; step <= horizon; step += 1) {
    const x = values.length - 1 + step;

    const predicted = Math.max(0, regression.intercept + regression.slope * x);

    predictions.push({
      step,

      predictedValue: Number(predicted.toFixed(2)),

      lowerBound: Number(Math.max(0, predicted - 1.96 * deviation).toFixed(2)),

      upperBound: Number((predicted + 1.96 * deviation).toFixed(2)),
    });
  }

  return {
    predictions,

    trend:
      regression.slope > 0
        ? "INCREASING"
        : regression.slope < 0
          ? "DECREASING"
          : "STABLE",

    slope: Number(regression.slope.toFixed(4)),

    historicalMean: Number(average.toFixed(2)),
  };
};

export const getForecasts = async ({
  organisationId,
  forecastType,
  limit = 50,
}) => {
  const parsedLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const forecasts = await ForecastSeries.findAll(organisationId, {
    forecastType,
    limit: parsedLimit,
  });

  return {
    data: forecasts,
    meta: {
      count: forecasts.length,
      limit: parsedLimit,
    },
  };
};

export const getForecastById = async ({ id, organisationId }) => {
  const forecast = await ForecastSeries.findById(id, organisationId);

  if (!forecast) {
    throw new Error("Forecast not found");
  }

  return forecast;
};

export const compareForecastWithActual = async ({ id, organisationId }) => {
  const forecast = await getForecastById({
    id,
    organisationId,
  });

  /*
   * The current ForecastSeries model does not expose
   * an actual-value source, so an actual comparison
   * cannot yet be calculated safely.
   */
  return {
    forecast,
    actualValue: null,
    variance: null,
    variancePercentage: null,
    comparisonAvailable: false,
  };
};

export const getCapacityForecast = async ({ organisationId, limit = 50 }) => {
  const parsedLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const forecasts = await ForecastSeries.findLatest(
    organisationId,
    "CAPACITY",
    parsedLimit,
  );

  return {
    forecasts,
    count: forecasts.length,
  };
};

export const generateForecast = async ({
  organisationId,
  userId,
  forecastType,
  historicalValues,
  horizon = 7,
  locationId = null,
  startDate = new Date(),
}) => {
  const model = await ModelVersion.findActive(forecastType);

  if (!model) {
    throw new Error(`No active model exists for ${forecastType}`);
  }

  const forecast = calculateForecast(historicalValues, horizon);

  const aiRun = await AIRun.create({
    organisationId,

    modelVersionId: model.id,

    runType: "FORECAST",

    inputSnapshot: {
      forecastType,
      historicalValues,
      horizon,
      locationId,
    },

    output: forecast,

    confidence: 0.8,

    explanation:
      "Statistical trend forecast generated from historical operational values.",

    requestedBy: userId,
  });

  const records = [];

  for (const prediction of forecast.predictions) {
    const targetTime = new Date(startDate);

    targetTime.setDate(targetTime.getDate() + prediction.step);

    const record = await ForecastSeries.create({
      organisationId,
      forecastType,
      locationId,

      targetTime,

      predictedValue: prediction.predictedValue,

      lowerBound: prediction.lowerBound,

      upperBound: prediction.upperBound,

      confidence: 0.8,

      modelVersionId: model.id,

      inputSnapshot: {
        aiRunId: aiRun.id,
        horizonStep: prediction.step,
      },
    });

    records.push(record);
  }

  return {
    aiRun,
    forecast,
    records,
  };
};

export default {
  calculateForecast,
  generateForecast,
};
