import { query } from "../config/database.js";

export const Notification = {
  async create(data) {
    const result = await query(
      `INSERT INTO notifications
       (
         organisation_id,
         user_id,
         type,
         title,
         message,
         severity,
         related_entity_type,
         related_entity_id,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'UNREAD')
       RETURNING *`,
      [
        data.organisationId,
        data.userId,
        data.type,
        data.title,
        data.message,
        data.severity || "INFO",
        data.relatedEntityType || null,
        data.relatedEntityId || null,
      ],
    );

    return result.rows[0];
  },

  async findForUser(
    userId,
    organisationId,
    limit = 50,
  ) {
    const result = await query(
      `SELECT *
       FROM notifications
       WHERE user_id = $1
         AND organisation_id = $2
       ORDER BY created_at DESC
       LIMIT $3`,
      [userId, organisationId, limit],
    );

    return result.rows;
  },

  async countUnread(userId, organisationId) {
    const result = await query(
      `SELECT COUNT(*)::int AS count
       FROM notifications
       WHERE user_id = $1
         AND organisation_id = $2
         AND status = 'UNREAD'`,
      [userId, organisationId],
    );

    return result.rows[0]?.count || 0;
  },

  async markRead(id, userId, organisationId) {
    const result = await query(
      `UPDATE notifications
       SET
         status = 'READ',
         read_at = COALESCE(read_at, NOW())
       WHERE id = $1
         AND user_id = $2
         AND organisation_id = $3
       RETURNING *`,
      [id, userId, organisationId],
    );

    return result.rows[0] || null;
  },

  async markAllRead(userId, organisationId) {
    const result = await query(
      `UPDATE notifications
       SET
         status = 'READ',
         read_at = COALESCE(read_at, NOW())
       WHERE user_id = $1
         AND organisation_id = $2
         AND status = 'UNREAD'
       RETURNING id`,
      [userId, organisationId],
    );

    return result.rowCount;
  },

  async deleteSelected(
    ids,
    userId,
    organisationId,
  ) {
    if (!Array.isArray(ids) || ids.length === 0) {
      return 0;
    }

    const result = await query(
      `DELETE FROM notifications
       WHERE id = ANY($1::uuid[])
         AND user_id = $2
         AND organisation_id = $3
       RETURNING id`,
      [ids, userId, organisationId],
    );

    return result.rowCount;
  },
};

export default Notification;
