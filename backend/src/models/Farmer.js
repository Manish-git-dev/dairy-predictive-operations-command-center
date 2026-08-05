import { query } from "../config/database.js";

export const Farmer = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM farmers
       WHERE id = $1
         AND organisation_id = $2
         AND deleted_at IS NULL`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findAll(organisationId, limit = 20, offset = 0) {
    const result = await query(
      `SELECT * FROM farmers
       WHERE organisation_id = $1
         AND deleted_at IS NULL
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [organisationId, limit, offset],
    );
    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO farmers
       (
         organisation_id,
         farmer_code,
         name,
         phone,
         village,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        data.organisationId,
        data.farmerCode,
        data.name,
        data.phone,
        data.village,
        data.status || "ACTIVE",
      ],
    );

    return result.rows[0];
  },
};

export default Farmer;
