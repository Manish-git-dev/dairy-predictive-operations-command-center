// Domain service placeholder.
import Task from "../models/Task.js";
import Escalation from "../models/Escalation.js";

import {
  sendTaskAssignmentNotification,
  sendEscalationNotification,
} from "./notifications/notificationService.js";

import { createAuditEvent } from "./auditService.js";

export const getTasks = async ({
  organisationId,
  page = 1,
  limit = 20,
  status,
  priority,
  workflowType,
  assignedTo,
}) => {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const [tasks, total] = await Promise.all([
    Task.findAllPaginated(organisationId, {
      limit: safeLimit,
      offset,
      status,
      priority,
      workflowType,
      assignedTo,
    }),
    Task.count(organisationId, { status, priority, workflowType, assignedTo }),
  ]);

  return {
    data: tasks,
    meta: {
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
      },
    },
  };
};

export const getTask = async ({ organisationId, taskId }) => {
  const task = await Task.findById(taskId, organisationId);

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  return task;
};

export const getTaskById = async ({ id, organisationId }) => {
  return getTask({ organisationId, taskId: id });
};

export const createTask = async (params) => {
  const { organisationId, createdBy, userId, data, ...rest } = params;
  const creatorId = createdBy || userId;
  const taskData = data || rest;

  const task = await Task.create({
    ...taskData,
    organisationId,
    createdBy: creatorId,
  });

  await createAuditEvent({
    organisationId,
    userId: creatorId,
    action: "TASK_CREATED",
    entityType: "TASK",
    entityId: task.id,
    newValue: task,
  });

  if (task.assigned_to) {
    await sendTaskAssignmentNotification({
      organisationId,
      userId: task.assigned_to,
      task,
    });
  }

  return task;
};

export const updateTask = async ({ id, organisationId, userId, changes }) => {
  const previous = await getTaskById({ id, organisationId });

  const updated = await Task.update(id, organisationId, changes);

  if (!updated) {
    const error = new Error("Task update failed");
    error.statusCode = 400;
    throw error;
  }

  await createAuditEvent({
    organisationId,
    userId,
    action: "TASK_UPDATED",
    entityType: "TASK",
    entityId: id,
    previousValue: previous,
    newValue: updated,
  });

  return updated;
};

export const assignTask = async ({
  taskId,
  assignedTo,
  reason,
  assignedBy,
  organisationId,
}) => {
  const previous = await getTaskById({ id: taskId, organisationId });

  const updated = await Task.assign(taskId, organisationId, assignedTo);

  await createAuditEvent({
    organisationId,
    userId: assignedBy,
    action: "TASK_ASSIGNED",
    entityType: "TASK",
    entityId: taskId,
    previousValue: { assignedTo: previous.assigned_to },
    newValue: { assignedTo },
    reason,
  });

  if (assignedTo) {
    await sendTaskAssignmentNotification({
      organisationId,
      userId: assignedTo,
      task: updated,
    });
  }

  return updated;
};

export const changeTaskStatus = async ({
  organisationId,
  userId,
  taskId,
  status,
  version,
}) => {
  const previous = await getTask({
    organisationId,
    taskId,
  });

  const updated = await Task.updateStatus(
    taskId,
    organisationId,
    status,
    version,
  );

  if (!updated) {
    throw new Error("Task was modified by another request. Refresh and retry.");
  }

  await createAuditEvent({
    organisationId,
    userId,

    action: "TASK_STATUS_CHANGED",

    entityType: "TASK",

    entityId: taskId,

    previousValue: {
      status: previous.status,
    },

    newValue: {
      status: updated.status,
    },
  });

  return updated;
};

export const escalateTask = async (params) => {
  const {
    organisationId,
    userId,
    escalatedBy,
    taskId,
    id,
    escalatedTo,
    reason,
    newPriority,
  } = params;

  const actorId = escalatedBy || userId;
  const targetTaskId = taskId || id;

  const task = await getTask({
    organisationId,
    taskId: targetTaskId,
  });

  const escalation = await Escalation.create({
    organisationId,
    taskId: targetTaskId,
    escalatedBy: actorId,
    escalatedTo,
    reason,
    previousPriority: task.priority,
    newPriority,
  });

  if (escalatedTo) {
    await sendEscalationNotification({
      organisationId,
      userId: escalatedTo,
      task: {
        ...task,
        priority: newPriority,
      },
    });
  }

  await createAuditEvent({
    organisationId,
    userId: actorId,
    action: "TASK_ESCALATED",
    entityType: "TASK",
    entityId: targetTaskId,
    reason,
    metadata: {
      escalationId: escalation.id,
      previousPriority: task.priority,
      newPriority,
    },
  });

  return escalation;
};

export const closeTask = async ({
  taskId,
  organisationId,
  closedBy,
  reason,
  version,
}) => {
  const previous = await getTaskById({ id: taskId, organisationId });

  let updated;
  if (version) {
    updated = await Task.updateStatus(taskId, organisationId, "CLOSED", version);
  } else {
    updated = await Task.update(taskId, organisationId, { status: "CLOSED" });
  }

  await createAuditEvent({
    organisationId,
    userId: closedBy,
    action: "TASK_CLOSED",
    entityType: "TASK",
    entityId: taskId,
    previousValue: { status: previous.status },
    newValue: { status: "CLOSED" },
    reason,
  });

  return updated || { ...previous, status: "CLOSED" };
};

export const getTaskTimeline = async ({ taskId, organisationId }) => {
  return Task.findTimeline(taskId, organisationId);
};

export default {
  getTasks,
  getTask,
  getTaskById,
  createTask,
  updateTask,
  assignTask,
  changeTaskStatus,
  escalateTask,
  closeTask,
  getTaskTimeline,
};
