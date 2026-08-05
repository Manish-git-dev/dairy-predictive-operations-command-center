import bcrypt from "bcrypt";

import { query } from "../config/database.js";
import env from "../config/env.js";
import User from "../models/User.js";

const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    organisationId: user.organisation_id,
    roleId: user.role_id,
    roleName: user.role_name,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    status: user.status,
    lastLoginAt: user.last_login_at,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
};

const parsePositiveInteger = (value, defaultValue, maximum = 100) => {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return defaultValue;
  }

  return Math.min(parsed, maximum);
};

export const getUsers = async ({
  organisationId,
  page = 1,
  limit = 20,
  search,
  status,
  roleId,
}) => {
  if (!organisationId) {
    throw createError("Organisation ID is required", 400);
  }

  const currentPage = parsePositiveInteger(page, 1, 100000);

  const pageSize = parsePositiveInteger(limit, 20, 100);

  const offset = (currentPage - 1) * pageSize;

  const conditions = ["u.organisation_id = $1", "u.deleted_at IS NULL"];

  const values = [organisationId];

  if (search) {
    values.push(`%${String(search).trim()}%`);

    const parameter = `$${values.length}`;

    conditions.push(`
      (
        u.first_name ILIKE ${parameter}
        OR u.last_name ILIKE ${parameter}
        OR u.email ILIKE ${parameter}
      )
    `);
  }

  if (status) {
    values.push(status);

    conditions.push(`u.status = $${values.length}`);
  }

  if (roleId) {
    values.push(roleId);

    conditions.push(`u.role_id = $${values.length}`);
  }

  const whereClause = conditions.join(" AND ");

  const countResult = await query(
    `
      SELECT COUNT(*)::integer AS total
      FROM users u
      WHERE ${whereClause}
    `,
    values,
  );

  const total = countResult.rows[0]?.total || 0;

  const dataValues = [...values, pageSize, offset];

  const limitParameter = `$${values.length + 1}`;

  const offsetParameter = `$${values.length + 2}`;

  const result = await query(
    `
      SELECT
        u.id,
        u.organisation_id,
        u.role_id,
        r.name AS role_name,
        u.email,
        u.first_name,
        u.last_name,
        u.status,
        u.last_login_at,
        u.created_at,
        u.updated_at
      FROM users u
      LEFT JOIN roles r
        ON r.id = u.role_id
      WHERE ${whereClause}
      ORDER BY
        u.created_at DESC,
        u.id DESC
      LIMIT ${limitParameter}
      OFFSET ${offsetParameter}
    `,
    dataValues,
  );

  return {
    data: result.rows.map(sanitizeUser),

    meta: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    },
  };
};

export const getUserById = async ({ id, organisationId }) => {
  if (!id || !organisationId) {
    throw createError("User ID and organisation ID are required", 400);
  }

  const user = await User.findById(id, organisationId);

  if (!user) {
    throw createError("User not found", 404);
  }

  return sanitizeUser(user);
};

export const createUser = async ({
  organisationId,
  roleId,
  email,
  password,
  firstName,
  lastName,
  status = "ACTIVE",
  createdBy,
}) => {
  if (
    !organisationId ||
    !roleId ||
    !email ||
    !password ||
    !firstName ||
    !lastName
  ) {
    throw createError(
      "Role, email, password, first name and last name are required",
      400,
    );
  }

  if (String(password).length < 8) {
    throw createError("Password must contain at least 8 characters", 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  const existingUser = await User.findByEmail(normalizedEmail);

  if (existingUser) {
    throw createError("A user with this email already exists", 409);
  }

  const roleResult = await query(
    `
      SELECT id, name
      FROM roles
      WHERE id = $1
        AND organisation_id = $2
      LIMIT 1
    `,
    [roleId, organisationId],
  );

  if (roleResult.rowCount === 0) {
    throw createError("Role not found", 400);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);

  const user = await User.create({
    organisationId,
    roleId,
    email: normalizedEmail,
    passwordHash,
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    status,
  });

  const result = await query(
    `
      SELECT
        u.id,
        u.organisation_id,
        u.role_id,
        r.name AS role_name,
        u.email,
        u.first_name,
        u.last_name,
        u.status,
        u.last_login_at,
        u.created_at,
        u.updated_at
      FROM users u
      LEFT JOIN roles r
        ON r.id = u.role_id
      WHERE u.id = $1
        AND u.organisation_id = $2
    `,
    [user.id, organisationId],
  );

  return sanitizeUser(result.rows[0]);
};

export const updateUser = async ({
  id,
  organisationId,
  changes,
  updatedBy,
}) => {
  if (!id || !organisationId) {
    throw createError("User ID and organisation ID are required", 400);
  }

  const existingUser = await User.findById(id, organisationId);

  if (!existingUser) {
    throw createError("User not found", 404);
  }

  const allowedFields = {
    firstName: "first_name",
    lastName: "last_name",
    email: "email",
    roleId: "role_id",
  };

  const updates = [];
  const values = [];

  for (const [requestField, databaseField] of Object.entries(allowedFields)) {
    if (changes?.[requestField] !== undefined) {
      let value = changes[requestField];

      if (requestField === "email") {
        value = String(value).trim().toLowerCase();

        const duplicate = await User.findByEmail(value);

        if (duplicate && duplicate.id !== id) {
          throw createError("A user with this email already exists", 409);
        }
      }

      if (requestField === "roleId") {
        const roleResult = await query(
          `
            SELECT id
            FROM roles
            WHERE id = $1
              AND organisation_id = $2
          `,
          [value, organisationId],
        );

        if (roleResult.rowCount === 0) {
          throw createError("Role not found", 400);
        }
      }

      values.push(value);

      updates.push(`${databaseField} = $${values.length}`);
    }
  }

  if (updates.length === 0) {
    return sanitizeUser(existingUser);
  }

  values.push(id);
  const idParameter = `$${values.length}`;

  values.push(organisationId);
  const organisationParameter = `$${values.length}`;

  const result = await query(
    `
      UPDATE users
      SET
        ${updates.join(", ")},
        updated_at = NOW()
      WHERE id = ${idParameter}
        AND organisation_id =
          ${organisationParameter}
        AND deleted_at IS NULL
      RETURNING id
    `,
    values,
  );

  if (result.rowCount === 0) {
    throw createError("User not found", 404);
  }

  return getUserById({
    id,
    organisationId,
  });
};

export const changeUserStatus = async ({
  id,
  status,
  organisationId,
  changedBy,
}) => {
  if (!id || !organisationId) {
    throw createError("User ID and organisation ID are required", 400);
  }

  const allowedStatuses = ["ACTIVE", "INACTIVE"];

  if (!allowedStatuses.includes(status)) {
    throw createError("Invalid user status", 400);
  }

  const user = await User.updateStatus(id, organisationId, status);

  if (!user) {
    throw createError("User not found", 404);
  }

  return getUserById({
    id,
    organisationId,
  });
};

export const getRoles = async () => {
  const result = await query(
    `
      SELECT
        id,
        name,
        description,
        created_at,
        updated_at
      FROM roles
      ORDER BY name ASC
    `,
  );

  return result.rows.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description,
    createdAt: role.created_at,
    updatedAt: role.updated_at,
  }));
};

export const getAccessHistory = async ({ userId, organisationId }) => {
  if (!userId || !organisationId) {
    throw createError("User ID and organisation ID are required", 400);
  }

  const user = await User.findById(userId, organisationId);

  if (!user) {
    throw createError("User not found", 404);
  }

  /*
   * Audit logs provide the best available access/activity
   * history in the current schema.
   */
  const result = await query(
    `
      SELECT
        id,
        action,
        entity_type,
        entity_id,
        ip_address,
        user_agent,
        created_at
      FROM audit_logs
      WHERE organisation_id = $1
        AND user_id = $2
      ORDER BY created_at DESC
      LIMIT 100
    `,
    [organisationId, userId],
  );

  return result.rows.map((record) => ({
    id: record.id,
    action: record.action,
    entityType: record.entity_type,
    entityId: record.entity_id,
    ipAddress: record.ip_address,
    userAgent: record.user_agent,
    createdAt: record.created_at,
  }));
};
