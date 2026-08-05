import { query } from "../config/database.js";

export const Role = {
  async findById(id) {
    const result = await query(`SELECT * FROM roles WHERE id = $1`, [id]);
    return result.rows[0] || null;
  },

  async findAll() {
    const result = await query(`SELECT * FROM roles ORDER BY name`);
    return result.rows;
  },

  async getPermissions(roleId) {
    const result = await query(
      `SELECT p.*
       FROM permissions p
       INNER JOIN role_permissions rp
         ON rp.permission_id = p.id
       WHERE rp.role_id = $1
       ORDER BY p.code`,
      [roleId],
    );

    return result.rows;
  },
};

export default Role;
