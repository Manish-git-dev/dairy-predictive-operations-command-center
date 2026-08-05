import { query } from "../config/database.js";

export const Permission = {
  async findAll() {
    const result = await query(`SELECT * FROM permissions ORDER BY code`);
    return result.rows;
  },

  async findByCode(code) {
    const result = await query(
      `SELECT * FROM permissions
       WHERE code = $1`,
      [code],
    );
    return result.rows[0] || null;
  },

  async hasPermission(roleId, code) {
    const result = await query(
      `SELECT EXISTS (
         SELECT 1
         FROM role_permissions rp
         INNER JOIN permissions p
           ON p.id = rp.permission_id
         WHERE rp.role_id = $1
           AND p.code = $2
       ) AS allowed`,
      [roleId, code],
    );

    return result.rows[0].allowed;
  },
};

export default Permission;
