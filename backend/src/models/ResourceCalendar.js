// ResourceCalendar data model placeholder.
import { query } from "../config/database.js";

export const ResourceCalendar = {
  async findRange(organisationId, from, to) {
    const result = await query(
      `SELECT * FROM resource_calendars
       WHERE organisation_id = $1
         AND start_time <= $3
         AND end_time >= $2
       ORDER BY start_time`,
      [organisationId, from, to],
    );

    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO resource_calendars
       (
         organisation_id,
         resource_type,
         resource_id,
         start_time,
         end_time,
         availability_status,
         capacity
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        data.organisationId,
        data.resourceType,
        data.resourceId,
        data.startTime,
        data.endTime,
        data.availabilityStatus || "AVAILABLE",
        data.capacity,
      ],
    );

    return result.rows[0];
  },
};

export default ResourceCalendar;
