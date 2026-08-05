// Comment data model placeholder.
import { query } from "../config/database.js";

export const Comment = {
  async create(data) {
    const result = await query(
      `INSERT INTO comments
       (
         organisation_id,
         entity_type,
         entity_id,
         user_id,
         content
       )
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [
        data.organisationId,
        data.entityType,
        data.entityId,
        data.userId,
        data.content,
      ],
    );

    return result.rows[0];
  },

  async findByEntity(organisationId, entityType, entityId) {
    const result = await query(
      `SELECT c.*, u.first_name, u.last_name
       FROM comments c
       LEFT JOIN users u ON u.id = c.user_id
       WHERE c.organisation_id = $1
         AND c.entity_type = $2
         AND c.entity_id = $3
       ORDER BY c.created_at`,
      [organisationId, entityType, entityId],
    );

    return result.rows;
  },
};

export default Comment;
