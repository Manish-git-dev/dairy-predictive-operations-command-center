// OperationalEvent data model placeholder.
import { query } from "../config/database.js";

export const OperationalEvent = {
  async create(data) {
    const result = await query(
      `INSERT INTO operational_events
       (
         organisation_id,
         event_type,
         entity_type,
         entity_id,
         event_time,
         location_id,
         payload
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
       RETURNING *`,
      [
        data.organisationId,
        data.eventType,
        data.entityType,
        data.entityId || null,
        data.eventTime || new Date(),
        data.locationId || null,
        JSON.stringify(data.payload || {}),
      ],
    );

    return result.rows[0];
  },

  async findRecent(organisationId, limit = 100) {
    const result = await query(
      `SELECT * FROM operational_events
       WHERE organisation_id = $1
       ORDER BY event_time DESC
       LIMIT $2`,
      [organisationId, limit],
    );

    return result.rows;
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM operational_events
       WHERE id = $1 AND organisation_id = $2`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findAll(organisationId, filters = {}) {
    const {
      limit = 20,
      offset = 0,
      workflowType,
      eventType,
      entityId,
    } = filters;
    const conditions = ["organisation_id = $1"];
    const values = [organisationId];

    if (workflowType) {
      values.push(workflowType);
      conditions.push(`entity_type = $${values.length}`);
    }
    if (eventType) {
      values.push(eventType);
      conditions.push(`event_type = $${values.length}`);
    }
    if (entityId) {
      values.push(entityId);
      conditions.push(`entity_id = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");
    values.push(limit, offset);

    const result = await query(
      `SELECT * FROM operational_events
       WHERE ${whereClause}
       ORDER BY event_time DESC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );
    return result.rows;
  },

  async count(organisationId, filters = {}) {
    const { workflowType, eventType, entityId } = filters;
    const conditions = ["organisation_id = $1"];
    const values = [organisationId];

    if (workflowType) {
      values.push(workflowType);
      conditions.push(`entity_type = $${values.length}`);
    }
    if (eventType) {
      values.push(eventType);
      conditions.push(`event_type = $${values.length}`);
    }
    if (entityId) {
      values.push(entityId);
      conditions.push(`entity_id = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");

    const result = await query(
      `SELECT COUNT(*)::int AS total FROM operational_events WHERE ${whereClause}`,
      values,
    );
    return result.rows[0]?.total || 0;
  },

  async update(id, organisationId, payload = {}) {
    const result = await query(
      `UPDATE operational_events
       SET payload = payload || $3::jsonb
       WHERE id = $1 AND organisation_id = $2
       RETURNING *`,
      [id, organisationId, JSON.stringify(payload)],
    );
    return result.rows[0] || null;
  },
};

export default OperationalEvent;
