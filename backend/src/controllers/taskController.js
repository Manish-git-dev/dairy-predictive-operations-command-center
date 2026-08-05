import * as taskService from "../services/taskService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const getTasks = async (req, res, next) => {
  try {
    const result = await taskService.getTasks({
      ...req.query,
      organisationId: req.user.organisationId,
      user: req.user,
    });

    return sendSuccess(res, {
      message: "Tasks retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Task retrieved successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask({
      ...req.body,
      organisationId: req.user.organisationId,
      createdBy: req.user.id,
    });

    return sendCreated(res, task, "Task created successfully");
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask({
      id: req.params.id,
      organisationId: req.user.organisationId,
      userId: req.user.id,
      changes: req.body,
    });

    return sendSuccess(res, {
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const assignTask = async (req, res, next) => {
  try {
    const task = await taskService.assignTask({
      taskId: req.params.id,
      assignedTo: req.body.assignedTo,
      reason: req.body.reason,
      version: req.body.version,
      assignedBy: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Task assigned successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const escalateTask = async (req, res, next) => {
  try {
    const result = await taskService.escalateTask({
      taskId: req.params.id,
      ...req.body,
      escalatedBy: req.user.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Task escalated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const closeTask = async (req, res, next) => {
  try {
    const task = await taskService.closeTask({
      taskId: req.params.id,
      organisationId: req.user.organisationId,
      closedBy: req.user.id,
      reason: req.body.reason,
      version: req.body.version,
    });

    return sendSuccess(res, {
      message: "Task closed successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const getTaskTimeline = async (req, res, next) => {
  try {
    const timeline = await taskService.getTaskTimeline({
      taskId: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Task timeline retrieved successfully",
      data: timeline,
    });
  } catch (error) {
    next(error);
  }
};
