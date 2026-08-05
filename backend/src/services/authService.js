import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import env from "../config/env.js";
import { query } from "../config/database.js";
import User from "../models/User.js";

const ACCESS_TOKEN_TYPE = "access";
const REFRESH_TOKEN_TYPE = "refresh";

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

const getRolePermissions = async (roleId) => {
  if (!roleId) {
    return [];
  }

  const result = await query(
    `
      SELECT p.code
      FROM role_permissions rp
      JOIN permissions p
        ON p.id = rp.permission_id
      WHERE rp.role_id = $1
      ORDER BY p.code
    `,
    [roleId],
  );

  return result.rows.map((row) => row.code);
};

const createAccessToken = (user, permissions = []) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      organisationId: user.organisation_id,
      roleId: user.role_id,
      role: user.role_name,
      permissions,
      type: ACCESS_TOKEN_TYPE,
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
    },
  );
};

const createRefreshToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      organisationId: user.organisation_id,
      type: REFRESH_TOKEN_TYPE,
    },
    env.jwt.refreshSecret,
    {
      expiresIn: env.jwt.refreshExpiresIn,
    },
  );
};

const verifyAccountCanLogin = (user) => {
  if (!user) {
    throw createError("Invalid email or password", 401);
  }

  if (user.status !== "ACTIVE") {
    throw createError("Your account is not active", 403);
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    throw createError("Your account is temporarily locked", 423);
  }
};

const registerFailedLogin = async (userId) => {
  await query(
    `
      UPDATE users
      SET
        failed_login_attempts =
          COALESCE(failed_login_attempts, 0) + 1,

        locked_until =
          CASE
            WHEN COALESCE(failed_login_attempts, 0) + 1 >= 5
            THEN NOW() + INTERVAL '15 minutes'
            ELSE locked_until
          END,

        updated_at = NOW()
      WHERE id = $1
    `,
    [userId],
  );
};

const clearFailedLogins = async (userId) => {
  await query(
    `
      UPDATE users
      SET
        failed_login_attempts = 0,
        locked_until = NULL,
        updated_at = NOW()
      WHERE id = $1
    `,
    [userId],
  );
};

export const login = async ({ email, password, ipAddress, userAgent }) => {
  if (!email || !password) {
    throw createError("Email and password are required", 400);
  }

  const user = await User.findByEmail(String(email).trim());

  verifyAccountCanLogin(user);

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    await registerFailedLogin(user.id);

    throw createError("Invalid email or password", 401);
  }

  await clearFailedLogins(user.id);
  await User.updateLastLogin(user.id);

  const permissions = await getRolePermissions(user.role_id);

  const accessToken = createAccessToken(user, permissions);

  const refreshToken = createRefreshToken(user);

  // We deliberately do not log passwords or tokens.
  console.log("User login successful", {
    userId: user.id,
    ipAddress,
    userAgent,
  });

  return {
    user: sanitizeUser({
      ...user,
      last_login_at: new Date(),
    }),
    accessToken,
    refreshToken,
  };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw createError("Refresh token is required", 400);
  }

  let payload;

  try {
    payload = jwt.verify(refreshToken, env.jwt.refreshSecret);
  } catch {
    throw createError("Invalid or expired refresh token", 401);
  }

  if (payload.type !== REFRESH_TOKEN_TYPE) {
    throw createError("Invalid refresh token", 401);
  }

  const user = await User.findById(payload.sub, payload.organisationId);

  verifyAccountCanLogin(user);

  const permissions = await getRolePermissions(user.role_id);

  return {
    accessToken: createAccessToken(user, permissions),
  };
};

export const logout = async ({
  userId,
  refreshToken,
  ipAddress,
  userAgent,
}) => {
  /*
   * JWTs are stateless in the current schema.
   *
   * A production-grade implementation can store hashed
   * refresh-token sessions in a dedicated table and revoke
   * the supplied refresh token here.
   */

  console.log("User logout", {
    userId,
    ipAddress,
    userAgent,
    refreshTokenProvided: Boolean(refreshToken),
  });

  return true;
};

export const getCurrentUser = async (userId) => {
  const result = await query(
    `
      SELECT
        u.*,
        r.name AS role_name
      FROM users u
      LEFT JOIN roles r
        ON r.id = u.role_id
      WHERE u.id = $1
        AND u.deleted_at IS NULL
      LIMIT 1
    `,
    [userId],
  );

  const user = result.rows[0];

  if (!user) {
    throw createError("User not found", 404);
  }

  return sanitizeUser(user);
};

export const requestPasswordReset = async (email) => {
  if (!email) {
    return;
  }

  const user = await User.findByEmail(String(email).trim());

  /*
   * Always return normally when the account does not exist.
   * This prevents account enumeration.
   */
  if (!user) {
    return;
  }

  /*
   * The current database schema does not contain a dedicated
   * password-reset-token table.
   *
   * Generate a token here, but do not persist or expose it
   * until a reset-token storage model/table is added.
   */
  crypto.randomBytes(32).toString("hex");

  return;
};

export const resetPassword = async ({ token, password }) => {
  if (!token || !password) {
    throw createError("Reset token and password are required", 400);
  }

  /*
   * We intentionally refuse to fake password-reset validation.
   * A reset token must be persisted and validated before a
   * password can safely be changed.
   */
  throw createError("Password reset token storage is not configured", 501);
};

export const changePassword = async ({
  userId,
  currentPassword,
  newPassword,
}) => {
  if (!userId || !currentPassword || !newPassword) {
    throw createError("Current password and new password are required", 400);
  }

  if (newPassword.length < 8) {
    throw createError("New password must contain at least 8 characters", 400);
  }

  const result = await query(
    `
      SELECT *
      FROM users
      WHERE id = $1
        AND deleted_at IS NULL
      LIMIT 1
    `,
    [userId],
  );

  const user = result.rows[0];

  if (!user) {
    throw createError("User not found", 404);
  }

  const passwordMatches = await bcrypt.compare(
    currentPassword,
    user.password_hash,
  );

  if (!passwordMatches) {
    throw createError("Current password is incorrect", 401);
  }

  const samePassword = await bcrypt.compare(newPassword, user.password_hash);

  if (samePassword) {
    throw createError(
      "New password must be different from the current password",
      400,
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);

  await query(
    `
      UPDATE users
      SET
        password_hash = $1,
        password_changed_at = NOW(),
        failed_login_attempts = 0,
        locked_until = NULL,
        updated_at = NOW()
      WHERE id = $2
    `,
    [passwordHash, userId],
  );

  return true;
};
