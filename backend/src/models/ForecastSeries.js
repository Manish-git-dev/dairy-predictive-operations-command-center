// ForecastSeries data model placeholder.
import { query } from "../config/database.js";

export const ForecastSeries = {
  async create(data) {
    const result = await query(
      `INSERT INTO forecast_series
       (
         organisation_id,
         forecast_type,
         location_id,
         forecast_time,
         target_time,
         predicted_value,
         lower_bound,
         upper_bound,
         confidence,
         model_version_id,
         input_snapshot,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12)
       RETURNING *`,
      [
        data.organisationId,
        data.forecastType,
        data.locationId || null,
        data.forecastTime || new Date(),
        data.targetTime,
        data.predictedValue,
        data.lowerBound,
        data.upperBound,
        data.confidence,
        data.modelVersionId,
        JSON.stringify(data.inputSnapshot || {}),
        data.status || "COMPLETED",
      ],
    );

    return result.rows[0];
  },

  async findAll(organisationId, filters = {}) {
    const { forecastType = null, limit = 50, offset = 0 } = filters;
    const conditions = ["organisation_id = $1"];
    const values = [organisationId];

    if (forecastType) {
      values.push(forecastType);
      conditions.push(`forecast_type = $${values.length}`);
    }

    values.push(limit, offset);

    const result = await query(
      `SELECT * FROM forecast_series
       WHERE ${conditions.join(" AND ")}
       ORDER BY target_time DESC
       LIMIT $${values.length - 1}
       OFFSET $${values.length}`,
      values,
    );

    return result.rows;
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM forecast_series
       WHERE id = $1
         AND organisation_id = $2`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findLatest(organisationId, type, limit = 50) {
    const result = await query(
      `SELECT * FROM forecast_series
       WHERE organisation_id = $1
         AND forecast_type = $2
       ORDER BY target_time DESC
       LIMIT $3`,
      [organisationId, type, limit],
    );
    return result.rows;
  },
};

export default ForecastSeries;
