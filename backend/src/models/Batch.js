import { query } from "../config/database.js";

export const Batch = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT * FROM batches
       WHERE id = $1
         AND organisation_id = $2`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO batches
       (
         organisation_id,
         batch_number,
         product_id,
         input_quantity,
         output_quantity,
         started_at,
         status
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        data.organisationId,
        data.batchNumber,
        data.productId,
        data.inputQuantity,
        data.outputQuantity || null,
        data.startedAt || new Date(),
        data.status || "IN_PROGRESS",
      ],
    );
    return result.rows[0];
  },
};

export default Batch;
