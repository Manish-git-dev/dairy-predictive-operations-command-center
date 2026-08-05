import { query } from "../config/database.js";

export const Organisation = {
  async findById(id) {
    const result = await query(
      `SELECT * FROM organisations
       WHERE id = $1 AND deleted_at IS NULL`,
      [id],
    );
    return result.rows[0] || null;
  },

  async findAll() {
    const result = await query(
      `SELECT * FROM organisations
       WHERE deleted_at IS NULL
       ORDER BY name`,
    );
    return result.rows;
  },

  async create({ name, code, timezone = "Asia/Kolkata" }) {
    const result = await query(
      `INSERT INTO organisations
       (name, code, timezone)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, code, timezone],
    );
    return result.rows[0];
  },
};

export default Organisation;
