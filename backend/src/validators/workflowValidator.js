import { z } from "zod";

const workflowTypes = [
  "MILK_COLLECTION",
  "TESTING",
  "CHILLING",
  "TRANSPORT",
  "PROCESSING",
  "PACKAGING",
  "DISTRIBUTION",
  "SETTLEMENT",
  "FARMER_SUPPORT",
];

const workflowStatuses = [
  "PENDING",
  "IN_PROGRESS",
  "PENDING_REVIEW",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
];

const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const slaRiskLevels = ["NORMAL", "WARNING", "HIGH", "CRITICAL"];

export const workflowQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().positive().max(100).default(20),

  search: z.string().trim().max(200).optional(),

  workflowType: z.enum(workflowTypes).optional(),

  status: z.enum(workflowStatuses).optional(),

  priority: z.enum(priorities).optional(),

  slaRisk: z.enum(slaRiskLevels).optional(),

  ownerId: z.string().uuid().optional(),

  locationId: z.string().uuid().optional(),

  fromDate: z.coerce.date().optional(),

  toDate: z.coerce.date().optional(),

  sortBy: z
    .enum(["created_at", "updated_at", "due_at", "priority", "status"])
    .default("created_at"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const createWorkflowSchema = z.object({
  workflowType: z.enum(workflowTypes),

  title: z.string().trim().min(3).max(200),

  description: z.string().trim().max(5000).optional(),

  priority: z.enum(priorities).default("MEDIUM"),

  ownerId: z.string().uuid().nullable().optional(),

  dueAt: z.coerce.date().optional(),

  sourceEntityType: z.string().trim().max(100).optional(),

  sourceEntityId: z.string().uuid().optional(),
});

export const updateWorkflowSchema = z.object({
  status: z.enum(workflowStatuses).optional(),

  priority: z.enum(priorities).optional(),

  ownerId: z.string().uuid().nullable().optional(),

  dueAt: z.coerce.date().nullable().optional(),

  reason: z.string().trim().max(2000).optional(),

  version: z.number().int().positive(),
});
