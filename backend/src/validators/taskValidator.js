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

const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const taskStatuses = [
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "PENDING_REVIEW",
  "COMPLETED",
  "CLOSED",
  "CANCELLED",
];

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters")
    .max(200),

  description: z.string().trim().max(5000).optional(),

  workflowType: z.enum(workflowTypes),

  priority: z.enum(priorities).default("MEDIUM"),

  assignedTo: z.string().uuid("Invalid assigned user ID").nullable().optional(),

  dueAt: z.coerce.date().optional(),

  sourceEntityType: z.string().trim().max(100).optional(),

  sourceEntityId: z.string().uuid().optional(),

  notes: z.string().trim().max(2000).optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(3).max(200).optional(),

    description: z.string().trim().max(5000).optional(),

    priority: z.enum(priorities).optional(),

    assignedTo: z.string().uuid().nullable().optional(),

    dueAt: z.coerce.date().nullable().optional(),

    status: z.enum(taskStatuses).optional(),

    reason: z.string().trim().min(3).max(2000).optional(),

    version: z.number().int().positive("Version must be positive"),
  })
  .refine((data) => Object.keys(data).length > 1, {
    message: "Provide at least one field to update",
  });

export const assignTaskSchema = z.object({
  assignedTo: z.string().uuid("Invalid assigned user ID"),

  reason: z.string().trim().min(3).max(1000),

  version: z.number().int().positive(),
});

export const escalateTaskSchema = z.object({
  reason: z.string().trim().min(5, "Escalation reason is required").max(2000),

  escalateTo: z.string().uuid().optional(),

  priority: z.enum(priorities).optional(),

  version: z.number().int().positive(),
});
