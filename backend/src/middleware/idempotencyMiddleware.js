import ApiError from "../utils/ApiError.js";

/*
 * Development implementation.
 *
 * For production/multiple backend instances,
 * replace this Map with PostgreSQL or Redis.
 */
const idempotencyStore = new Map();

const MAX_KEY_LENGTH = 255;

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

const createStoreKey = (organisationId, key, method, path) => {
  return [organisationId, method, path, key].join(":");
};

const removeExpiredEntries = () => {
  const now = Date.now();

  for (const [key, record] of idempotencyStore.entries()) {
    if (record.expiresAt <= now) {
      idempotencyStore.delete(key);
    }
  }
};

export const requireIdempotencyKey = (req, res, next) => {
  try {
    const idempotencyKey = req.get("Idempotency-Key");

    if (!idempotencyKey) {
      throw new ApiError(
        400,
        "Idempotency-Key header is required for this operation",
        [],
        "IDEMPOTENCY_KEY_REQUIRED",
      );
    }

    if (idempotencyKey.length > MAX_KEY_LENGTH) {
      throw new ApiError(
        400,
        "Idempotency key is too long",
        [],
        "INVALID_IDEMPOTENCY_KEY",
      );
    }

    if (!req.user?.organisationId) {
      throw new ApiError(
        403,
        "Organisation context is required",
        [],
        "ORGANISATION_REQUIRED",
      );
    }

    removeExpiredEntries();

    const storeKey = createStoreKey(
      req.user.organisationId,
      idempotencyKey,
      req.method,
      req.baseUrl + req.path,
    );

    const existing = idempotencyStore.get(storeKey);

    if (existing) {
      if (existing.processing) {
        throw new ApiError(
          409,
          "A request with this idempotency key is already being processed",
          [],
          "IDEMPOTENCY_REQUEST_IN_PROGRESS",
        );
      }

      return res.status(existing.statusCode).json(existing.body);
    }

    idempotencyStore.set(storeKey, {
      processing: true,

      createdAt: Date.now(),

      expiresAt: Date.now() + DEFAULT_TTL_MS,
    });

    req.idempotencyKey = idempotencyKey;

    const originalJson = res.json.bind(res);

    res.json = (body) => {
      /*
       * Cache successful material writes.
       *
       * Failed requests can be corrected
       * and retried by the client.
       */
      if (res.statusCode >= 200 && res.statusCode < 300) {
        idempotencyStore.set(storeKey, {
          processing: false,

          statusCode: res.statusCode,

          body,

          createdAt: Date.now(),

          expiresAt: Date.now() + DEFAULT_TTL_MS,
        });
      } else {
        idempotencyStore.delete(storeKey);
      }

      return originalJson(body);
    };

    res.on("close", () => {
      const record = idempotencyStore.get(storeKey);

      if (record?.processing) {
        idempotencyStore.delete(storeKey);
      }
    });

    next();
  } catch (error) {
    next(error);
  }
};
