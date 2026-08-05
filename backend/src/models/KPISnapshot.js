// KPISnapshot data model placeholder.
import { query } from "../config/database.js";

export const KPISnapshot = {
  async create(data) {
    const result = await query(
      `INSERT INTO kpi_snapshots
       (
         organisation_id,
         snapshot_time,
         collection_volume,
         fat_percentage,
         snf_percentage,
         rejection_rate,
         chilling_time_minutes,
         plant_yield,
         spoilage_rate,
         delivery_sla_percentage,
         payment_accuracy_percentage
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        data.organisationId,
        data.snapshotTime || new Date(),
        data.collectionVolume,
        data.fatPercentage,
        data.snfPercentage,
        data.rejectionRate,
        data.chillingTimeMinutes,
        data.plantYield,
        data.spoilageRate,
        data.deliverySlaPercentage,
        data.paymentAccuracyPercentage,
      ],
    );

    return result.rows[0];
  },

  async findRange(organisationId, from, to) {
    const result = await query(
      `SELECT * FROM kpi_snapshots
       WHERE organisation_id = $1
         AND snapshot_time BETWEEN $2 AND $3
       ORDER BY snapshot_time`,
      [organisationId, from, to],
    );

    return result.rows;
  },

  async latest(organisationId) {
    const result = await query(
      `SELECT * FROM kpi_snapshots
       WHERE organisation_id = $1
       ORDER BY snapshot_time DESC
       LIMIT 1`,
      [organisationId],
    );

    return result.rows[0] || null;
  },
};

export default KPISnapshot;
