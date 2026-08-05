// AuditLog data model placeholder.
import { query } from "../config/database.js";

export const AuditLog = {
  async create(data) {
    const result = await query(
      `INSERT INTO audit_logs
       (
         organisation_id,
         user_id,
         action,
         entity_type,
         entity_id,
         previous_value,
         new_value,
         outcome,
         reason,
         ip_address,
         user_agent,
         metadata
       )
       VALUES
       ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9,$10,$11,$12::jsonb)
       RETURNING *`,
      [
        data.organisationId,
        data.userId || null,
        data.action,
        data.entityType || null,
        data.entityId || null,
        data.previousValue ? JSON.stringify(data.previousValue) : null,
        data.newValue ? JSON.stringify(data.newValue) : null,
        data.outcome || "SUCCESS",
        data.reason || null,
        data.ipAddress || null,
        data.userAgent || null,
        JSON.stringify(data.metadata || {}),
      ],
    );

    return result.rows[0];
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM audit_logs
       WHERE id = $1
         AND organisation_id = $2`,
      [id, organisationId],
    );

    return result.rows[0] || null;
  },

  async findEntityHistory(organisationId, entityType, entityId) {
    const result = await query(
      `SELECT * FROM audit_logs
       WHERE organisation_id = $1
         AND entity_type = $2
         AND entity_id = $3
       ORDER BY created_at DESC`,
      [organisationId, entityType, entityId],
    );

    return result.rows;
  },
};

export default AuditLog;
