import { query } from "../config/database.js";

export const Product = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT * FROM products
       WHERE organisation_id = $1
         AND deleted_at IS NULL
       ORDER BY name`,
      [organisationId],
    );
    return result.rows;
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM products
       WHERE id = $1
         AND organisation_id = $2
         AND deleted_at IS NULL`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },
};

export default Product;
