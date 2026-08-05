// Configuration data model placeholder.
import { query } from "../config/database.js";

export const Configuration = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT * FROM configurations
       WHERE organisation_id = $1
       ORDER BY config_key`,
      [organisationId],
    );

    return result.rows;
  },

  async findByKey(organisationId, key) {
    const result = await query(
      `SELECT * FROM configurations
       WHERE organisation_id = $1
         AND config_key = $2`,
      [organisationId, key],
    );

    return result.rows[0] || null;
  },

  async upsert(organisationId, key, value, updatedBy) {
    const result = await query(
      `INSERT INTO configurations
       (organisation_id, config_key, config_value, updated_by)
       VALUES ($1,$2,$3::jsonb,$4)
       ON CONFLICT (organisation_id, config_key)
       DO UPDATE SET
         config_value = EXCLUDED.config_value,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()
       RETURNING *`,
      [organisationId, key, JSON.stringify(value), updatedBy],
    );

    return result.rows[0];
  },
};

export default Configuration;
