import jwt from "jsonwebtoken";

import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const extractBearerToken = (req) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return null;
  }

  const [scheme, token] = authorization.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token;
};

export const authenticate = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      throw new ApiError(
        401,
        "Authentication token is required",
        [],
        "AUTH_TOKEN_REQUIRED",
      );
    }

    const secret = env.jwt.secret;

    if (!secret) {
      throw new ApiError(
        500,
        "JWT configuration is unavailable",
        [],
        "JWT_CONFIGURATION_ERROR",
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw new ApiError(
          401,
          "Authentication token has expired",
          [],
          "AUTH_TOKEN_EXPIRED",
        );
      }

      throw new ApiError(
        401,
        "Invalid authentication token",
        [],
        "INVALID_AUTH_TOKEN",
      );
    }

    if (!decoded.userId) {
      throw new ApiError(
        401,
        "Invalid authentication token payload",
        [],
        "INVALID_TOKEN_PAYLOAD",
      );
    }

    /*
     * The token should contain only the minimum
     * identity information required by the API.
     *
     * Services may additionally verify the user
     * against the database for sensitive actions.
     */
    req.user = {
      id: decoded.userId,

      email: decoded.email || null,

      role: decoded.role || null,

      roleId: decoded.roleId || null,

      organisationId: decoded.organisationId || null,

      permissions: Array.isArray(decoded.permissions)
        ? decoded.permissions
        : [],
    };

    req.authToken = token;

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      return next();
    }

    const secret = env.jwt.secret;

    if (!secret) {
      return next();
    }

    try {
      const decoded = jwt.verify(token, secret);

      req.user = {
        id: decoded.userId,

        email: decoded.email || null,

        role: decoded.role || null,

        roleId: decoded.roleId || null,

        organisationId: decoded.organisationId || null,

        permissions: Array.isArray(decoded.permissions)
          ? decoded.permissions
          : [],
      };
    } catch {
      /*
       * Optional authentication deliberately
       * continues as an anonymous request.
       */
    }

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;
