// ModelVersion data model placeholder.
import { query } from "../config/database.js";

export const ModelVersion = {
  async findActive(modelType) {
    const result = await query(
      `SELECT * FROM model_versions
       WHERE model_type = $1
         AND status = 'ACTIVE'
       ORDER BY deployed_at DESC
       LIMIT 1`,
      [modelType],
    );

    return result.rows[0] || null;
  },

  async findById(id) {
    const result = await query(`SELECT * FROM model_versions WHERE id = $1`, [
      id,
    ]);

    return result.rows[0] || null;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO model_versions
       (
         model_type,
         version,
         provider,
         metrics,
         acceptance_thresholds,
         status,
         deployed_at
       )
       VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7)
       RETURNING *`,
      [
        data.modelType,
        data.version,
        data.provider,
        JSON.stringify(data.metrics || {}),
        JSON.stringify(data.acceptanceThresholds || {}),
        data.status || "ACTIVE",
        data.deployedAt || new Date(),
      ],
    );

    return result.rows[0];
  },
};

export default ModelVersion;
