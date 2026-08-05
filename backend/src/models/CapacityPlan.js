// CapacityPlan data model placeholder.
import { query } from "../config/database.js";

export const CapacityPlan = {
  async findRange(organisationId, from, to) {
    const result = await query(
      `SELECT * FROM capacity_plans
       WHERE organisation_id = $1
         AND plan_date BETWEEN $2 AND $3
       ORDER BY plan_date`,
      [organisationId, from, to],
    );
    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO capacity_plans
       (
         organisation_id,
         resource_type,
         resource_id,
         plan_date,
         available_capacity,
         planned_workload
       )
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [
        data.organisationId,
        data.resourceType,
        data.resourceId,
        data.planDate,
        data.availableCapacity,
        data.plannedWorkload,
      ],
    );
    return result.rows[0];
  },
};

export default CapacityPlan;
