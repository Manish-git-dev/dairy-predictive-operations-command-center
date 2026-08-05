import { query } from "../config/database.js";

export const Inventory = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT i.*, p.name AS product_name
       FROM inventory i
       LEFT JOIN products p ON p.id = i.product_id
       WHERE i.organisation_id = $1
       ORDER BY i.updated_at DESC`,
      [organisationId],
    );
    return result.rows;
  },

  async adjust(id, organisationId, quantityChange) {
    const result = await query(
      `UPDATE inventory
       SET quantity = quantity + $3,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $1
         AND organisation_id = $2
       RETURNING *`,
      [id, organisationId, quantityChange],
    );

    return result.rows[0] || null;
  },
};

export default Inventory;
