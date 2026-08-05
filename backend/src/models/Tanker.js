import { query } from "../config/database.js";

export const Tanker = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM tankers
       WHERE id = $1
         AND organisation_id = $2
         AND deleted_at IS NULL`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findAvailable(organisationId) {
    const result = await query(
      `SELECT * FROM tankers
       WHERE organisation_id = $1
         AND status = 'AVAILABLE'
         AND deleted_at IS NULL
       ORDER BY vehicle_number`,
      [organisationId],
    );
    return result.rows;
  },
};

export default Tanker;
