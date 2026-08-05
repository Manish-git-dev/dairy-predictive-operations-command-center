import { useMemo } from "react";

import useAuth from "./useAuth";

import {
  hasAnyPermission,
  hasEveryPermission,
  hasPermission,
} from "../utils/permissions";

import { USER_ROLES } from "../utils/constants";

const decodeJwtPayload = (token) => {
  if (!token) {
    return null;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return null;
    }

    const base64Url = parts[1];

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");

    const payload = decodeURIComponent(
      window
        .atob(paddedBase64)
        .split("")
        .map(
          (character) =>
            `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`,
        )
        .join(""),
    );

    return JSON.parse(payload);
  } catch {
    return null;
  }
};

const usePermissions = () => {
  const { user, permissions: contextPermissions } = useAuth();

  const permissions = useMemo(() => {
    if (Array.isArray(contextPermissions) && contextPermissions.length > 0) {
      return contextPermissions;
    }

    const accessToken = localStorage.getItem("accessToken");

    const payload = decodeJwtPayload(accessToken);

    return Array.isArray(payload?.permissions) ? payload.permissions : [];
  }, [contextPermissions]);

  const isOperationsAdmin =
    user?.role === USER_ROLES.OPERATIONS_ADMIN ||
    user?.roleName === USER_ROLES.OPERATIONS_ADMIN ||
    user?.role_name === USER_ROLES.OPERATIONS_ADMIN;

  const can = (permission) => {
    /*
     * This mirrors the backend RBAC behavior:
     * OPERATIONS_ADMIN receives privileged access.
     */
    if (isOperationsAdmin) {
      return true;
    }

    return hasPermission(permissions, permission);
  };

  const canAll = (...requiredPermissions) => {
    if (isOperationsAdmin) {
      return true;
    }

    return hasEveryPermission(permissions, requiredPermissions);
  };

  const canAny = (...requiredPermissions) => {
    if (isOperationsAdmin) {
      return true;
    }

    return hasAnyPermission(permissions, requiredPermissions);
  };

  return {
    permissions,
    can,
    canAll,
    canAny,
    isOperationsAdmin,
  };
};

export default usePermissions;
