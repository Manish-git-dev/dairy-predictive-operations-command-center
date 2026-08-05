// Task data model placeholder.
import { query } from "../config/database.js";

export const Task = {
  async findAll(organisationId) {
    const result = await query(
      `SELECT
       t.*,
       u.first_name AS owner_first_name,
       u.last_name AS owner_last_name
     FROM tasks t
     LEFT JOIN users u
       ON u.id = t.assigned_to
     WHERE t.organisation_id = $1
       AND t.deleted_at IS NULL
     ORDER BY t.created_at DESC`,
      [organisationId],
    );

    return result.rows;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO tasks
       (
         organisation_id,
         title,
         description,
         workflow_type,
         priority,
         assigned_to,
         due_at,
         status,
         source_entity_type,
         source_entity_id,
         created_by
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        data.organisationId,
        data.title,
        data.description || null,
        data.workflowType,
        data.priority || "MEDIUM",
        data.assignedTo || null,
        data.dueAt || null,
        data.status || "OPEN",
        data.sourceEntityType || null,
        data.sourceEntityId || null,
        data.createdBy,
      ],
    );

    return result.rows[0];
  },

  async updateStatus(id, organisationId, status, version) {
    const result = await query(
      `UPDATE tasks
       SET status = $3,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $1
         AND organisation_id = $2
         AND version = $4
       RETURNING *`,
      [id, organisationId, status, version],
    );

    return result.rows[0] || null;
  },

  async findById(id, organisationId) {
    const result = await query(
      `SELECT
         t.*,
         u.first_name AS owner_first_name,
         u.last_name AS owner_last_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.id = $1 AND t.organisation_id = $2 AND t.deleted_at IS NULL`,
      [id, organisationId],
    );
    return result.rows[0] || null;
  },

  async findAllPaginated(organisationId, filters = {}) {
    const {
      limit = 20,
      offset = 0,
      status,
      priority,
      workflowType,
      assignedTo,
    } = filters;
    const conditions = ["t.organisation_id = $1", "t.deleted_at IS NULL"];
    const values = [organisationId];

    if (status) {
      values.push(status);
      conditions.push(`t.status = $${values.length}`);
    }
    if (priority) {
      values.push(priority);
      conditions.push(`t.priority = $${values.length}`);
    }
    if (workflowType) {
      values.push(workflowType);
      conditions.push(`t.workflow_type = $${values.length}`);
    }
    if (assignedTo) {
      values.push(assignedTo);
      conditions.push(`t.assigned_to = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");
    values.push(limit, offset);

    const result = await query(
      `SELECT
         t.*,
         u.first_name AS owner_first_name,
         u.last_name AS owner_last_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );

    return result.rows;
  },

  async count(organisationId, filters = {}) {
    const { status, priority, workflowType, assignedTo } = filters;
    const conditions = ["t.organisation_id = $1", "t.deleted_at IS NULL"];
    const values = [organisationId];

    if (status) {
      values.push(status);
      conditions.push(`t.status = $${values.length}`);
    }
    if (priority) {
      values.push(priority);
      conditions.push(`t.priority = $${values.length}`);
    }
    if (workflowType) {
      values.push(workflowType);
      conditions.push(`t.workflow_type = $${values.length}`);
    }
    if (assignedTo) {
      values.push(assignedTo);
      conditions.push(`t.assigned_to = $${values.length}`);
    }

    const whereClause = conditions.join(" AND ");

    const result = await query(
      `SELECT COUNT(*)::int AS total FROM tasks t WHERE ${whereClause}`,
      values,
    );
    return result.rows[0]?.total || 0;
  },

  async update(id, organisationId, changes = {}) {
    const allowed = [
      "title",
      "description",
      "priority",
      "status",
      "due_at",
      "workflow_type",
    ];
    const setClause = [];
    const values = [id, organisationId];

    for (const [key, val] of Object.entries(changes)) {
      const dbKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
      if (allowed.includes(dbKey) && val !== undefined) {
        values.push(val);
        setClause.push(`${dbKey} = $${values.length}`);
      }
    }

    if (setClause.length === 0) {
      return this.findById(id, organisationId);
    }

    setClause.push("updated_at = NOW()");

    const result = await query(
      `UPDATE tasks
       SET ${setClause.join(", ")}
       WHERE id = $1 AND organisation_id = $2 AND deleted_at IS NULL
       RETURNING *`,
      values,
    );

    return result.rows[0] || null;
  },

  async assign(id, organisationId, assignedTo) {
    const result = await query(
      `UPDATE tasks
       SET assigned_to = $3,
           updated_at = NOW()
       WHERE id = $1 AND organisation_id = $2 AND deleted_at IS NULL
       RETURNING *`,
      [id, organisationId, assignedTo],
    );
    return result.rows[0] || null;
  },

  async findTimeline(taskId, organisationId) {
    const result = await query(
      `SELECT
         a.id,
         a.action,
         a.entity_type,
         a.entity_id,
         a.previous_value,
         a.new_value,
         a.created_at,
         u.first_name,
         u.last_name,
         u.email
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.user_id
       WHERE a.organisation_id = $2
         AND a.entity_type = 'TASK'
         AND a.entity_id = $1
       ORDER BY a.created_at ASC`,
      [taskId, organisationId],
    );
    return result.rows;
  },
};

export default Task;
