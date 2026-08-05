import { query } from "../config/database.js";

export const Report = {
  async create(data) {
    const result = await query(
      `INSERT INTO reports
       (
         organisation_id,
         name,
         report_type,
         format,
         filters,
         status,
         requested_by
       )
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)
       RETURNING *`,
      [
        data.organisationId,
        data.name,
        data.reportType,
        data.format,
        JSON.stringify(data.filters || {}),
        data.status || "PENDING",
        data.requestedBy,
      ],
    );

    return result.rows[0];
  },

  async findAll({
    organisationId,
    reportType,
    status,
    limit = 20,
    offset = 0,
  }) {
    const conditions = [
      "organisation_id = $1",
    ];

    const values = [organisationId];

    if (reportType) {
      values.push(reportType);
      conditions.push(
        `report_type = $${values.length}`,
      );
    }

    if (status) {
      values.push(status);
      conditions.push(
        `status = $${values.length}`,
      );
    }

    values.push(limit);
    const limitPosition = values.length;

    values.push(offset);
    const offsetPosition = values.length;

    const result = await query(
      `SELECT *
       FROM reports
       WHERE ${conditions.join(" AND ")}
       ORDER BY created_at DESC
       LIMIT $${limitPosition}
       OFFSET $${offsetPosition}`,
      values,
    );

    return result.rows;
  },

  async count({
    organisationId,
    reportType,
    status,
  }) {
    const conditions = [
      "organisation_id = $1",
    ];

    const values = [organisationId];

    if (reportType) {
      values.push(reportType);
      conditions.push(
        `report_type = $${values.length}`,
      );
    }

    if (status) {
      values.push(status);
      conditions.push(
        `status = $${values.length}`,
      );
    }

    const result = await query(
      `SELECT COUNT(*)::int AS count
       FROM reports
       WHERE ${conditions.join(" AND ")}`,
      values,
    );

    return result.rows[0]?.count || 0;
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT *
       FROM reports
       WHERE id = $1
         AND organisation_id = $2`,
      [id, organisationId],
    );

    return result.rows[0] || null;
  },

  async updateStatus(
    id,
    status,
    storageReference = null,
  ) {
    const result = await query(
      `UPDATE reports
       SET
         status = $2,
         storage_reference =
           COALESCE($3, storage_reference),
         updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, status, storageReference],
    );

    return result.rows[0] || null;
  },
};

export default Report;
