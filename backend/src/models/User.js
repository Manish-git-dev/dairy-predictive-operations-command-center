import { query } from "../config/database.js";

export const User = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT u.*, r.name AS role_name
       FROM users u
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1
         AND u.organisation_id = $2
         AND u.deleted_at IS NULL`,
      [id, organisationId],
    );

    return result.rows[0] || null;
  },

  async findByEmail(email) {
    const result = await query(
      `SELECT u.*, r.name AS role_name
       FROM users u
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE LOWER(u.email) = LOWER($1)
         AND u.deleted_at IS NULL
       LIMIT 1`,
      [email],
    );

    return result.rows[0] || null;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO users
       (
         organisation_id,
         role_id,
         email,
         password_hash,
         first_name,
         last_name,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING
         id, organisation_id, role_id,
         email, first_name, last_name,
         status, created_at`,
      [
        data.organisationId,
        data.roleId,
        data.email,
        data.passwordHash,
        data.firstName,
        data.lastName,
        data.status || "ACTIVE",
      ],
    );

    return result.rows[0];
  },

  async updateLastLogin(id) {
    await query(
      `UPDATE users
       SET last_login_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [id],
    );
  },

  async updateStatus(id, organisationId, status) {
    const result = await query(
      `UPDATE users
       SET status = $3,
           updated_at = NOW()
       WHERE id = $1
         AND organisation_id = $2
       RETURNING *`,
      [id, organisationId, status],
    );

    return result.rows[0] || null;
  },
};

export default User;
