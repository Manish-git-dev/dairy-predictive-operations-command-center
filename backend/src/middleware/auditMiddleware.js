import * as auditService from "../services/auditService.js";

const getClientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];

  if (forwarded) {
    return String(forwarded).split(",")[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || null;
};

export const auditAction = (action, entityType = null) => {
  return (req, res, next) => {
    const startedAt = Date.now();

    const originalJson = res.json.bind(res);

    res.json = (body) => {
      const durationMs = Date.now() - startedAt;

      /*
       * Do not include passwords, JWTs,
       * API keys, or full request bodies
       * in audit metadata.
       */
      const auditEvent = {
        organisationId: req.user?.organisationId || null,

        userId: req.user?.id || null,

        action,

        entityType,

        entityId: req.params?.id || null,

        outcome:
          res.statusCode >= 200 && res.statusCode < 400 ? "SUCCESS" : "FAILURE",

        ipAddress: getClientIp(req),

        userAgent: req.get("user-agent") || null,

        metadata: {
          method: req.method,

          path: req.originalUrl,

          statusCode: res.statusCode,

          durationMs,

          requestId: req.requestId || null,
        },
      };

      /*
       * Audit writing is intentionally
       * asynchronous here so normal reads
       * are not delayed.
       *
       * Critical services such as AI
       * approval/payment changes should
       * additionally write their own
       * transaction-aware audit event.
       */
      Promise.resolve(auditService.createAuditEvent(auditEvent)).catch(
        (error) => {
          console.error("Failed to create audit event:", error);
        },
      );

      return originalJson(body);
    };

    next();
  };
};

export const auditDataAccess = auditAction("DATA_ACCESS", "DATA");

export const auditExport = auditAction("EXPORT", "REPORT");

export const auditAIExecution = auditAction("AI_EXECUTION", "AI_RUN");

export const auditConfigurationChange = auditAction(
  "CONFIGURATION_CHANGE",
  "CONFIGURATION",
);
