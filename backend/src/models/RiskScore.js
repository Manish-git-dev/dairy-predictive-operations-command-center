// RiskScore data model placeholder.
import { query } from "../config/database.js";

export const RiskScore = {
  async create(data) {
    const result = await query(
      `INSERT INTO risk_scores
       (
         organisation_id,
         entity_type,
         entity_id,
         risk_type,
         score,
         risk_level,
         confidence,
         factors,
         calculated_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,NOW())
       RETURNING *`,
      [
        data.organisationId,
        data.entityType,
        data.entityId,
        data.riskType,
        data.score,
        data.riskLevel,
        data.confidence,
        JSON.stringify(data.factors || []),
      ],
    );

    return result.rows[0];
  },

  async latest(organisationId, entityType, entityId) {
    const result = await query(
      `SELECT * FROM risk_scores
       WHERE organisation_id = $1
         AND entity_type = $2
         AND entity_id = $3
       ORDER BY calculated_at DESC
       LIMIT 1`,
      [organisationId, entityType, entityId],
    );

    return result.rows[0] || null;
  },
};

export default RiskScore;
