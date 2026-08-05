import * as forecastingService from "../services/ai/forecastingService.js";
import * as explanationService from "../services/ai/explanationService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const generateForecast = async (req, res, next) => {
  try {
    const forecast = await forecastingService.generateForecast({
      ...req.body,
      organisationId: req.user.organisationId,
      userId: req.user.id,
    });

    return sendCreated(res, forecast, "Forecast generated successfully");
  } catch (error) {
    next(error);
  }
};

export const getForecasts = async (req, res, next) => {
  try {
    const result = await forecastingService.getForecasts({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Forecasts retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getForecastById = async (req, res, next) => {
  try {
    const forecast = await forecastingService.getForecastById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Forecast retrieved successfully",
      data: forecast,
    });
  } catch (error) {
    next(error);
  }
};

export const explainForecast = async (req, res, next) => {
  try {
    const forecast = await forecastingService.getForecastById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    const explanation = await explanationService.explainForecast(forecast);

    return sendSuccess(res, {
      message: "Forecast explanation generated successfully",
      data: explanation,
    });
  } catch (error) {
    next(error);
  }
};

export const compareForecastWithActual = async (req, res, next) => {
  try {
    const result = await forecastingService.compareForecastWithActual({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Forecast comparison retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCapacityForecast = async (req, res, next) => {
  try {
    const result = await forecastingService.getCapacityForecast({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Capacity forecast retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
