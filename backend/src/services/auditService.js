import AuditLog from "../models/AuditLog.js";
import { query } from "../config/database.js";

export const createAuditEvent = async ({
  organisationId,
  userId,
  action,
  entityType,
  entityId,
  previousValue = null,
  newValue = null,
  outcome = "SUCCESS",
  reason = null,
  ipAddress = null,
  userAgent = null,
  metadata = {},
}) => {
  return AuditLog.create({
    organisationId,
    userId,
    action,
    entityType,
    entityId,
    previousValue,
    newValue,
    outcome,
    reason,
    ipAddress,
    userAgent,
    metadata,
  });
};

export const recordEntityChange = async ({
  organisationId,
  userId,
  action,
  entityType,
  entityId,
  previousValue,
  newValue,
  reason,
  metadata,
}) => {
  return createAuditEvent({
    organisationId,
    userId,
    action,
    entityType,
    entityId,
    previousValue,
    newValue,
    reason,
    metadata,
  });
};

export const getAuditLogs = async ({
  organisationId,
  page = 1,
  limit = 20,
  action,
  entityType,
  userId,
}) => {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (safePage - 1) * safeLimit;

  const conditions = ["a.organisation_id = $1"];
  const values = [organisationId];

  if (action) {
    values.push(action);
    conditions.push(`a.action = $${values.length}`);
  }

  if (entityType) {
    values.push(entityType);
    conditions.push(`a.entity_type = $${values.length}`);
  }

  if (userId) {
    values.push(userId);
    conditions.push(`a.user_id = $${values.length}`);
  }

  const whereClause = conditions.join(" AND ");

  const countResult = await query(
    `
      SELECT COUNT(*)::int AS total
      FROM audit_logs a
      WHERE ${whereClause}
    `,
    values,
  );

  const queryValues = [...values, safeLimit, offset];

  const result = await query(
    `
      SELECT
        a.*,
        u.first_name,
        u.last_name,
        u.email
      FROM audit_logs a
      LEFT JOIN users u
        ON u.id = a.user_id
      WHERE ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    queryValues,
  );

  const total = countResult.rows[0]?.total || 0;

  return {
    data: result.rows,
    meta: {
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    },
  };
};

export const getAuditLogById = async ({ id, organisationId }) => {
  const auditLog = await AuditLog.findById(id, organisationId);

  if (!auditLog) {
    const error = new Error("Audit log not found");
    error.statusCode = 404;
    throw error;
  }

  return auditLog;
};

export const getEntityHistory = async ({
  organisationId,
  entityType,
  entityId,
}) => {
  return AuditLog.findEntityHistory(organisationId, entityType, entityId);
};

export const getAuditSummary = async ({ organisationId }) => {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE outcome = 'SUCCESS'
        )::int AS successful,
        COUNT(*) FILTER (
          WHERE outcome <> 'SUCCESS'
        )::int AS failed,
        COUNT(DISTINCT user_id)::int AS active_users
      FROM audit_logs
      WHERE organisation_id = $1
    `,
    [organisationId],
  );

  const actionsResult = await query(
    `
      SELECT
        action,
        COUNT(*)::int AS count
      FROM audit_logs
      WHERE organisation_id = $1
      GROUP BY action
      ORDER BY count DESC
    `,
    [organisationId],
  );

  return {
    ...result.rows[0],
    actions: actionsResult.rows,
  };
};

export default {
  createAuditEvent,
  recordEntityChange,
  getAuditLogs,
  getAuditLogById,
  getEntityHistory,
  getAuditSummary,
};
