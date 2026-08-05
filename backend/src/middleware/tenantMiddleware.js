import ApiError from "../utils/ApiError.js";

export const requireTenant = (req, res, next) => {
  try {
    if (!req.user) {
      throw new ApiError(
        401,
        "Authentication is required",
        [],
        "AUTHENTICATION_REQUIRED",
      );
    }

    if (!req.user.organisationId) {
      throw new ApiError(
        403,
        "No organisation is assigned to this account",
        [],
        "ORGANISATION_REQUIRED",
      );
    }

    req.organisationId = req.user.organisationId;

    next();
  } catch (error) {
    next(error);
  }
};

export const enforceTenantIsolation = (req, res, next) => {
  try {
    if (!req.user?.organisationId) {
      throw new ApiError(
        403,
        "Organisation context is unavailable",
        [],
        "ORGANISATION_REQUIRED",
      );
    }

    const authenticatedOrganisationId = String(req.user.organisationId);

    const requestedOrganisationId =
      req.params?.organisationId ||
      req.body?.organisationId ||
      req.query?.organisationId;

    if (
      requestedOrganisationId &&
      String(requestedOrganisationId) !== authenticatedOrganisationId
    ) {
      throw new ApiError(
        403,
        "Access to another organisation is not permitted",
        [],
        "TENANT_ACCESS_DENIED",
      );
    }

    /*
     * Never trust organisationId supplied
     * by the frontend for protected writes.
     *
     * The authenticated tenant always wins.
     */
    if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
      req.body.organisationId = authenticatedOrganisationId;
    }

    req.organisationId = authenticatedOrganisationId;

    next();
  } catch (error) {
    next(error);
  }
};

export const getTenantId = (req) => {
  return req.organisationId || req.user?.organisationId || null;
};
