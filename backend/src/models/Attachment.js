// Attachment data model placeholder.
import { query } from "../config/database.js";

export const Attachment = {
  async create(data) {
    const result = await query(
      `INSERT INTO attachments
       (
         organisation_id,
         entity_type,
         entity_id,
         original_name,
         mime_type,
         file_size,
         checksum,
         storage_reference,
         storage_version,
         access_policy,
         uploaded_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        data.organisationId,
        data.entityType,
        data.entityId,
        data.originalName,
        data.mimeType,
        data.fileSize,
        data.checksum,
        data.storageReference,
        data.storageVersion || "1",
        data.accessPolicy || "PRIVATE",
        data.uploadedBy,
      ],
    );

    return result.rows[0];
  },

  async findByEntity(organisationId, entityType, entityId) {
    const result = await query(
      `SELECT * FROM attachments
       WHERE organisation_id = $1
         AND entity_type = $2
         AND entity_id = $3
         AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [organisationId, entityType, entityId],
    );

    return result.rows;
  },
};

export default Attachment;
