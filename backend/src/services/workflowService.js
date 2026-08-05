// Domain service placeholder.
import OperationalEvent from "../models/OperationalEvent.js";
import Task from "../models/Task.js";

import { calculateSLAStatus } from "./slaService.js";

export const WORKFLOW_TYPES = Object.freeze([
  "MILK_COLLECTION",
  "TESTING",
  "CHILLING",
  "TRANSPORT",
  "PROCESSING",
  "PACKAGING",
  "DISTRIBUTION",
  "SETTLEMENT",
  "FARMER_SUPPORT",
]);

export const recordWorkflowEvent = async ({
  organisationId,
  workflowType,
  entityId,
  locationId,
  eventType,
  payload = {},
}) => {
  if (!WORKFLOW_TYPES.includes(workflowType)) {
    throw new Error("Unsupported workflow type");
  }

  return OperationalEvent.create({
    organisationId,

    eventType,

    entityType: workflowType,

    entityId,

    locationId,

    payload,
  });
};

export const getRecentWorkflowEvents = async ({
  organisationId,
  limit = 100,
}) => {
  return OperationalEvent.findRecent(organisationId, limit);
};

export const buildWorkflowSummary = async ({ organisationId, tasks = [] }) => {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const summary = {};

  for (const workflowType of WORKFLOW_TYPES) {
    const workflowTasks = safeTasks.filter(
      (task) => task.workflow_type === workflowType,
    );

    summary[workflowType] = {
      total: workflowTasks.length,

      open: workflowTasks.filter((task) => task.status === "OPEN").length,

      inProgress: workflowTasks.filter((task) => task.status === "IN_PROGRESS")
        .length,

      closed: workflowTasks.filter((task) => task.status === "CLOSED").length,

      breached: workflowTasks.filter((task) => {
        if (!task.due_at) {
          return false;
        }

        return calculateSLAStatus({
          createdAt: task.created_at,

          dueAt: task.due_at,

          completedAt: task.completed_at,
        }).breached;
      }).length,
    };
  }

  return {
    organisationId,
    generatedAt: new Date().toISOString(),
    workflows: summary,
  };
};

export const getWorkflowSummary = async ({ organisationId }) => {
  const tasks = await Task.findAll(organisationId);

  const workflow = await buildWorkflowSummary({
    organisationId,
    tasks,
  });

  return {
    ...workflow,

    totals: {
      total: tasks.length,

      open: tasks.filter((task) => task.status === "OPEN").length,

      inProgress: tasks.filter((task) => task.status === "IN_PROGRESS").length,

      closed: tasks.filter((task) => task.status === "CLOSED").length,
    },
  };
};

export const getRiskSummary = async ({ organisationId }) => {
  return {
    organisationId,
    totalRisks: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    openAnomalies: 0,
  };
};

export const getWorkflows = async ({
  organisationId,
  page = 1,
  limit = 20,
  workflowType,
  eventType,
}) => {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const [events, total] = await Promise.all([
    OperationalEvent.findAll(organisationId, {
      limit: safeLimit,
      offset,
      workflowType,
      eventType,
    }),
    OperationalEvent.count(organisationId, { workflowType, eventType }),
  ]);

  return {
    data: events,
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

export const getWorkflowById = async ({ id, organisationId }) => {
  const event = await OperationalEvent.findById(id, organisationId);

  if (!event) {
    const error = new Error("Workflow event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};

export const createWorkflow = async ({
  organisationId,
  createdBy,
  workflowType,
  entityId,
  locationId,
  eventType = "INITIALIZED",
  payload = {},
}) => {
  return recordWorkflowEvent({
    organisationId,
    workflowType,
    entityId,
    locationId,
    eventType,
    payload: {
      ...payload,
      createdBy,
    },
  });
};

export const updateWorkflow = async ({ id, organisationId, userId, changes }) => {
  const event = await getWorkflowById({ id, organisationId });

  const updated = await OperationalEvent.update(id, organisationId, {
    ...changes,
    updatedBy: userId,
  });

  return updated || event;
};

export const getWorkflowHistory = async ({ id, organisationId }) => {
  const event = await getWorkflowById({ id, organisationId });

  if (!event.entity_id) {
    return [event];
  }

  return OperationalEvent.findAll(organisationId, {
    entityId: event.entity_id,
    workflowType: event.entity_type,
  });
};

export default {
  WORKFLOW_TYPES,
  recordWorkflowEvent,
  getRecentWorkflowEvents,
  buildWorkflowSummary,
  getWorkflowSummary,
  getRiskSummary,
  getWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  getWorkflowHistory,
};
