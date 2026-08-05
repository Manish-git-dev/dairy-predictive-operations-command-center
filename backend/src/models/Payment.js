import { query } from "../config/database.js";

export const Payment = {
  async findById(id, organisationId) {
    const result = await query(
      `SELECT p.*, f.name AS farmer_name
       FROM payments p
       LEFT JOIN farmers f ON f.id = p.farmer_id
       WHERE p.id = $1
         AND p.organisation_id = $2`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findByFarmer(farmerId, organisationId) {
    const result = await query(
      `SELECT * FROM payments
       WHERE farmer_id = $1
         AND organisation_id = $2
       ORDER BY created_at DESC`,
      [farmerId, organisationId],
    );
    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO payments
       (
         organisation_id,
         farmer_id,
         amount,
         payment_reference,
         status,
         due_at
       )
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        data.organisationId,
        data.farmerId,
        data.amount,
        data.paymentReference,
        data.status || "PENDING",
        data.dueAt,
      ],
    );

    return result.rows[0];
  },
};

export default Payment;
