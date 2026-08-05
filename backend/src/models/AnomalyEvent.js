// AnomalyEvent data model placeholder.
import { query } from "../config/database.js";

export const AnomalyEvent = {
  async create(data) {
    const result = await query(
      `INSERT INTO anomaly_events
       (
         organisation_id,
         metric,
         entity_type,
         entity_id,
         observed_value,
         expected_value,
         deviation,
         severity,
         confidence,
         contributing_factors,
         detected_at,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,NOW(),$11)
       RETURNING *`,
      [
        data.organisationId,
        data.metric,
        data.entityType || null,
        data.entityId || null,
        data.observedValue,
        data.expectedValue,
        data.deviation,
        data.severity,
        data.confidence,
        JSON.stringify(data.contributingFactors || []),
        data.status || "OPEN",
      ],
    );

    return result.rows[0];
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM anomaly_events
       WHERE id = $1
         AND organisation_id = $2`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findAll(organisationId, filters = {}) {
    const { limit = 20, offset = 0, status, severity, metric } = filters;
    const conditions = ["organisation_id = $1"];
    const values = [organisationId];

    if (status) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }
    if (severity) {
      values.push(severity);
      conditions.push(`severity = $${values.length}`);
    }
    if (metric) {
      values.push(metric);
      conditions.push(`metric = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");
    values.push(limit, offset);

    const result = await query(
      `SELECT * FROM anomaly_events
       WHERE ${whereClause}
       ORDER BY detected_at DESC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );
    return result.rows;
  },

  async count(organisationId, filters = {}) {
    const { status, severity, metric } = filters;
    const conditions = ["organisation_id = $1"];
    const values = [organisationId];

    if (status) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }
    if (severity) {
      values.push(severity);
      conditions.push(`severity = $${values.length}`);
    }
    if (metric) {
      values.push(metric);
      conditions.push(`metric = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");

    const result = await query(
      `SELECT COUNT(*)::int AS total FROM anomaly_events WHERE ${whereClause}`,
      values,
    );
    return result.rows[0]?.total || 0;
  },

  async updateStatus(id, organisationId, status) {
    const result = await query(
      `UPDATE anomaly_events
       SET status = $3,
           updated_at = NOW()
       WHERE id = $1 AND organisation_id = $2
       RETURNING *`,
      [id, organisationId, status],
    );
    return result.rows[0] || null;
  },
};

export default AnomalyEvent;
