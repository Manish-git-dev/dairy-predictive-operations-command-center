import * as workflowService from "../services/workflowService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const getWorkflows = async (req, res, next) => {
  try {
    const result = await workflowService.getWorkflows({
      ...(req.validatedQuery || req.query),
      organisationId: req.user.organisationId,
      user: req.user,
    });

    return sendSuccess(res, {
      message: "Workflow queue retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkflowById = async (req, res, next) => {
  try {
    const workflow = await workflowService.getWorkflowById({
      id: req.params.id,
      organisationId: req.user.organisationId,
      user: req.user,
    });

    return sendSuccess(res, {
      message: "Workflow retrieved successfully",
      data: workflow,
    });
  } catch (error) {
    next(error);
  }
};

export const createWorkflow = async (req, res, next) => {
  try {
    const workflow = await workflowService.createWorkflow({
      ...req.body,
      organisationId: req.user.organisationId,
      createdBy: req.user.id,
    });

    return sendCreated(res, workflow, "Workflow created successfully");
  } catch (error) {
    next(error);
  }
};

export const updateWorkflow = async (req, res, next) => {
  try {
    const workflow = await workflowService.updateWorkflow({
      id: req.params.id,
      organisationId: req.user.organisationId,
      userId: req.user.id,
      changes: req.body,
    });

    return sendSuccess(res, {
      message: "Workflow updated successfully",
      data: workflow,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkflowHistory = async (req, res, next) => {
  try {
    const history = await workflowService.getWorkflowHistory({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Workflow history retrieved successfully",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkflowSummary = async (req, res, next) => {
  try {
    const data = await workflowService.getWorkflowSummary({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Workflow summary retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
