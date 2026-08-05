import * as settingsService from "../services/settingsService.js";
import * as thresholdService from "../services/thresholdService.js";
import * as slaService from "../services/slaService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const getSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getSettings({
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Settings retrieved successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSetting = async (req, res, next) => {
  try {
    const setting = await settingsService.updateSetting({
      key: req.params.key,
      value: req.body.value,
      organisationId: req.user.organisationId,
      updatedBy: req.user.id,
      reason: req.body.reason,
    });

    return sendSuccess(res, {
      message: "Setting updated successfully",
      data: setting,
    });
  } catch (error) {
    next(error);
  }
};

export const getThresholds = async (req, res, next) => {
  try {
    const thresholds = await thresholdService.getThresholds({
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Thresholds retrieved successfully",
      data: thresholds,
    });
  } catch (error) {
    next(error);
  }
};

export const createThreshold = async (req, res, next) => {
  try {
    const threshold = await thresholdService.createThreshold({
      ...req.body,
      organisationId: req.user.organisationId,
      createdBy: req.user.id,
    });

    return sendCreated(res, threshold, "Threshold created successfully");
  } catch (error) {
    next(error);
  }
};

export const updateThreshold = async (req, res, next) => {
  try {
    const threshold = await thresholdService.updateThreshold({
      id: req.params.id,
      ...req.body,
      organisationId: req.user.organisationId,
      updatedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "Threshold updated successfully",
      data: threshold,
    });
  } catch (error) {
    next(error);
  }
};

export const getSLARules = async (req, res, next) => {
  try {
    const rules = await slaService.getSLARules({
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "SLA rules retrieved successfully",
      data: rules,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSLARule = async (req, res, next) => {
  try {
    const rule = await slaService.updateSLARule({
      id: req.params.id,
      ...req.body,
      organisationId: req.user.organisationId,
      updatedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "SLA rule updated successfully",
      data: rule,
    });
  } catch (error) {
    next(error);
  }
};

export const getAISettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getAISettings({
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "AI settings retrieved successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};
