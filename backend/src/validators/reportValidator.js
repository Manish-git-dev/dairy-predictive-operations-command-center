import { z } from "zod";

const reportTypes = [
  "OPERATIONAL_COMMAND_CENTER",
  "DEMAND_FORECAST",
  "WORKLOAD_FORECAST",
  "ANOMALY_RISK",
  "RESOURCE_ASSIGNMENT",
  "PREDICTION_OUTCOME",
  "FARMER_PAYMENT",
  "DELIVERY_SLA",
  "CUSTOM",
];

export const reportQuerySchema = z
  .object({
    reportType: z.enum(reportTypes).optional(),

    fromDate: z.coerce.date().optional(),

    toDate: z.coerce.date().optional(),

    locationId: z.string().uuid().optional(),

    workflowType: z
      .enum([
        "MILK_COLLECTION",
        "TESTING",
        "CHILLING",
        "TRANSPORT",
        "PROCESSING",
        "PACKAGING",
        "DISTRIBUTION",
        "SETTLEMENT",
        "FARMER_SUPPORT",
      ])
      .optional(),

    status: z.string().trim().max(100).optional(),

    page: z.coerce.number().int().positive().default(1),

    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .refine(
    (data) => {
      if (data.fromDate && data.toDate) {
        return data.fromDate <= data.toDate;
      }

      return true;
    },
    {
      message: "From date cannot be later than to date",

      path: ["fromDate"],
    },
  );

export const generateReportSchema = z
  .object({
    name: z.string().trim().min(3).max(200),

    reportType: z.enum(reportTypes),

    format: z.enum(["CSV", "PDF"]),

    fromDate: z.coerce.date(),

    toDate: z.coerce.date(),

    filters: z.record(z.string(), z.unknown()).optional(),

    saveConfiguration: z.boolean().default(false),
  })
  .refine((data) => data.fromDate <= data.toDate, {
    message: "From date cannot be later than to date",

    path: ["fromDate"],
  });

export const scheduleReportSchema = z.object({
  reportType: z.enum(reportTypes),

  name: z.string().trim().min(3).max(200),

  format: z.enum(["CSV", "PDF"]),

  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY"]),

  recipients: z.array(z.string().email()).min(1).max(50),

  filters: z.record(z.string(), z.unknown()).optional(),

  enabled: z.boolean().default(true),
});
