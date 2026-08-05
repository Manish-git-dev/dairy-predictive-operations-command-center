import { query } from "../config/database.js";

export const QualityTest = {
  async findByMilkLot(milkLotId, organisationId) {
    const result = await query(
      `SELECT * FROM quality_tests
       WHERE milk_lot_id = $1
         AND organisation_id = $2
       ORDER BY tested_at DESC`,
      [milkLotId, organisationId],
    );
    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO quality_tests
       (
         organisation_id,
         milk_lot_id,
         technician_id,
         fat_percentage,
         snf_percentage,
         temperature_celsius,
         result,
         rejection_reason,
         tested_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       RETURNING *`,
      [
        data.organisationId,
        data.milkLotId,
        data.technicianId,
        data.fatPercentage,
        data.snfPercentage,
        data.temperatureCelsius,
        data.result,
        data.rejectionReason || null,
      ],
    );

    return result.rows[0];
  },
};

export default QualityTest;
