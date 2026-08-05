// SLARule data model placeholder.
import { query } from "../config/database.js";

export const SLARule = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT * FROM sla_rules
       WHERE organisation_id = $1
       ORDER BY workflow_type`,
      [organisationId],
    );
    return result.rows;
  },

  async findByWorkflow(organisationId, workflowType) {
    const result = await query(
      `SELECT * FROM sla_rules
       WHERE organisation_id = $1
         AND workflow_type = $2
         AND enabled = TRUE
       LIMIT 1`,
      [organisationId, workflowType],
    );

    return result.rows[0] || null;
  },

  async update(id, organisationId, data) {
    const result = await query(
      `
      UPDATE sla_rules
      SET
        target_minutes = COALESCE(
          $3,
          target_minutes
        ),
        warning_percentage = COALESCE(
          $4,
          warning_percentage
        ),
        enabled = COALESCE(
          $5,
          enabled
        )
      WHERE id = $1
        AND organisation_id = $2
      RETURNING *
    `,
      [
        id,
        organisationId,
        data.targetMinutes ?? null,
        data.warningPercentage ?? null,
        data.enabled ?? null,
      ],
    );

    return result.rows[0] || null;
  },
};

export default SLARule;
