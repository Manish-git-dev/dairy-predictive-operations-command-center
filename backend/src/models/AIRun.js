// AIRun data model placeholder.
import { query } from "../config/database.js";

export const AIRun = {
  async create(data) {
    const result = await query(
      `INSERT INTO ai_runs
       (
         organisation_id,
         model_version_id,
         run_type,
         input_snapshot,
         output,
         confidence,
         explanation,
         status,
         requested_by,
         started_at,
         completed_at
       )
       VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        data.organisationId,
        data.modelVersionId,
        data.runType,
        JSON.stringify(data.inputSnapshot || {}),
        JSON.stringify(data.output || {}),
        data.confidence,
        data.explanation || null,
        data.status || "COMPLETED",
        data.requestedBy || null,
        data.startedAt || new Date(),
        data.completedAt || new Date(),
      ],
    );

    return result.rows[0];
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT ar.*, mv.version AS model_version
       FROM ai_runs ar
       LEFT JOIN model_versions mv
         ON mv.id = ar.model_version_id
       WHERE ar.id = $1
         AND ar.organisation_id = $2`,
      [id, organisationId],
    );

    return result.rows[0] || null;
  },
};

export default AIRun;
