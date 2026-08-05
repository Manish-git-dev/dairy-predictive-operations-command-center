// Escalation data model placeholder.
import { query } from "../config/database.js";

export const Escalation = {
  async create(data) {
    const result = await query(
      `INSERT INTO escalations
       (
         organisation_id,
         task_id,
         escalated_by,
         escalated_to,
         reason,
         previous_priority,
         new_priority,
         created_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
       RETURNING *`,
      [
        data.organisationId,
        data.taskId,
        data.escalatedBy,
        data.escalatedTo || null,
        data.reason,
        data.previousPriority,
        data.newPriority,
      ],
    );

    return result.rows[0];
  },

  async findByTask(taskId, organisationId) {
    const result = await query(
      `SELECT * FROM escalations
       WHERE task_id = $1
         AND organisation_id = $2
       ORDER BY created_at DESC`,
      [taskId, organisationId],
    );

    return result.rows;
  },
};

export default Escalation;
