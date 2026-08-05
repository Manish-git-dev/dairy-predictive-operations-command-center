import { query } from "../config/database.js";

export const MilkLot = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT ml.*,
              f.name AS farmer_name,
              cc.name AS collection_centre_name
       FROM milk_lots ml
       LEFT JOIN farmers f ON f.id = ml.farmer_id
       LEFT JOIN collection_centres cc
         ON cc.id = ml.collection_centre_id
       WHERE ml.id = $1
         AND ml.organisation_id = $2`,
      [id, organisationId],
    );

    return result.rows[0] || null;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO milk_lots
       (
         organisation_id,
         farmer_id,
         collection_centre_id,
         lot_number,
         quantity_litres,
         collected_at,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        data.organisationId,
        data.farmerId,
        data.collectionCentreId,
        data.lotNumber,
        data.quantityLitres,
        data.collectedAt || new Date(),
        data.status || "COLLECTED",
      ],
    );

    return result.rows[0];
  },
};

export default MilkLot;
