// Threshold data model placeholder.
import { query } from "../config/database.js";

export const Threshold = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT * FROM thresholds
       WHERE organisation_id = $1
       ORDER BY metric`,
      [organisationId],
    );
    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO thresholds
       (
         organisation_id,
         metric,
         warning_value,
         critical_value,
         operator,
         enabled,
         created_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        data.organisationId,
        data.metric,
        data.warningValue,
        data.criticalValue,
        data.operator || "GREATER_THAN",
        data.enabled ?? true,
        data.createdBy,
      ],
    );

    return result.rows[0];
  },

  async update(id, organisationId, data) {
    const result = await query(
      `
      UPDATE thresholds
      SET
        warning_value = COALESCE(
          $3,
          warning_value
        ),
        critical_value = COALESCE(
          $4,
          critical_value
        ),
        operator = COALESCE(
          $5,
          operator
        ),
        enabled = COALESCE(
          $6,
          enabled
        )
      WHERE id = $1
        AND organisation_id = $2
      RETURNING *
    `,
      [
        id,
        organisationId,
        data.warningValue ?? null,
        data.criticalValue ?? null,
        data.operator ?? null,
        data.enabled ?? null,
      ],
    );

    return result.rows[0] || null;
  },
};

export default Threshold;
