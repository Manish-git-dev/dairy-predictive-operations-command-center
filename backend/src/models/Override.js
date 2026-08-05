// Override data model placeholder.
import { query } from "../config/database.js";

export const Override = {
  async create(data) {
    const result = await query(
      `INSERT INTO overrides
       (
         organisation_id,
         ai_run_id,
         overridden_by,
         original_value,
         corrected_value,
         reason,
         created_at
       )
       VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,NOW())
       RETURNING *`,
      [
        data.organisationId,
        data.aiRunId,
        data.overriddenBy,
        JSON.stringify(data.originalValue),
        JSON.stringify(data.correctedValue),
        data.reason,
      ],
    );

    return result.rows[0];
  },
};

export default Override;
