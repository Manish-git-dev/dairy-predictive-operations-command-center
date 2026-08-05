import { z } from "zod";

const reviewDecisions = ["APPROVED", "REJECTED", "OVERRIDDEN"];

export const aiReviewSchema = z
  .object({
    decision: z.enum(reviewDecisions),

    reason: z
      .string()
      .trim()
      .min(5, "A reason is required for the AI review decision")
      .max(2000),

    correctedValue: z.unknown().optional(),

    notes: z.string().trim().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "OVERRIDDEN" && data.correctedValue === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,

        path: ["correctedValue"],

        message: "A corrected value is required when overriding an AI result",
      });
    }
  });

export const predictionRequestSchema = z.object({
  predictionType: z.enum([
    "DEMAND",
    "WORKLOAD",
    "RESOURCE_REQUIREMENT",
    "SERVICE_RISK",
  ]),

  locationId: z.string().uuid().optional(),

  horizonHours: z.coerce.number().int().min(1).max(720).default(24),

  includeExplanation: z.boolean().default(true),
});

export const anomalyRequestSchema = z.object({
  locationId: z.string().uuid().optional(),

  metric: z
    .enum([
      "COLLECTION_VOLUME",
      "FAT",
      "SNF",
      "REJECTION_RATE",
      "CHILLING_TIME",
      "PLANT_YIELD",
      "SPOILAGE",
      "DELIVERY_SLA",
      "PAYMENT_ACCURACY",
    ])
    .optional(),

  fromDate: z.coerce.date().optional(),

  toDate: z.coerce.date().optional(),
});

export const preventiveActionReviewSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED", "DEFERRED", "OVERRIDDEN"]),

  reason: z.string().trim().min(5).max(2000),

  overrideAction: z.string().trim().max(5000).optional(),
});
