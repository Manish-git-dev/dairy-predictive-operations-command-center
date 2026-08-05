// Approval data model placeholder.
import { query } from "../config/database.js";

export const Approval = {
  async create(data) {
    const result = await query(
      `INSERT INTO approvals
       (
         organisation_id,
         ai_run_id,
         reviewer_id,
         decision,
         reason,
         reviewed_at
       )
       VALUES ($1,$2,$3,$4,$5,NOW())
       RETURNING *`,
      [
        data.organisationId,
        data.aiRunId,
        data.reviewerId,
        data.decision,
        data.reason,
      ],
    );

    return result.rows[0];
  },

  async findByAIRun(aiRunId, organisationId) {
    const result = await query(
      `SELECT * FROM approvals
       WHERE ai_run_id = $1
         AND organisation_id = $2
       ORDER BY reviewed_at DESC`,
      [aiRunId, organisationId],
    );

    return result.rows;
  },
};

export default Approval;
