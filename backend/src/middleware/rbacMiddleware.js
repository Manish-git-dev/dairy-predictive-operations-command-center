import ApiError from "../utils/ApiError.js";
import { USER_ROLES } from "../utils/constants.js";

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(
          401,
          "Authentication is required",
          [],
          "AUTHENTICATION_REQUIRED",
        );
      }

      if (!req.user.role) {
        throw new ApiError(
          403,
          "No role is assigned to this account",
          [],
          "ROLE_REQUIRED",
        );
      }

      if (!allowedRoles.includes(req.user.role)) {
        throw new ApiError(
          403,
          "You do not have permission to perform this action",
          [],
          "ROLE_ACCESS_DENIED",
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const requirePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new ApiError(
          401,
          "Authentication is required",
          [],
          "AUTHENTICATION_REQUIRED",
        );
      }

      /*
       * Operations Admin receives privileged
       * application access.
       *
       * Tenant isolation still applies separately.
       */
      if (req.user.role === USER_ROLES.OPERATIONS_ADMIN) {
        return next();
      }

      const userPermissions = req.user.permissions || [];

      const hasPermission = requiredPermissions.every((permission) =>
        userPermissions.includes(permission),
      );

      if (!hasPermission) {
        throw new ApiError(
          403,
          "Required permission has not been granted",
          [],
          "PERMISSION_DENIED",
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const adminOnly = requireRole(USER_ROLES.OPERATIONS_ADMIN);

export const managementOnly = requireRole(
  USER_ROLES.OPERATIONS_ADMIN,
  USER_ROLES.MANAGER,
);

export const analyticalAccess = requireRole(
  USER_ROLES.OPERATIONS_ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.ANALYST,
);

export const authenticatedRoles = requireRole(
  USER_ROLES.OPERATIONS_ADMIN,
  USER_ROLES.MANAGER,
  USER_ROLES.ANALYST,
  USER_ROLES.FIELD_STAFF,
);
