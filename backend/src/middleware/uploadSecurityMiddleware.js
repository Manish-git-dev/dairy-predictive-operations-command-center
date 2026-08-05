import multer from "multer";
import path from "path";
import crypto from "crypto";

import ApiError from "../utils/ApiError.js";

const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE_MB || 10) * 1024 * 1024;

const allowedMimeTypes = new Set([
  "application/pdf",

  "text/csv",

  "image/jpeg",
  "image/png",
  "image/webp",

  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const allowedExtensions = new Set([
  ".pdf",
  ".csv",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".xlsx",
  ".docx",
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  try {
    const extension = path.extname(file.originalname).toLowerCase();

    const validMimeType = allowedMimeTypes.has(file.mimetype);

    const validExtension = allowedExtensions.has(extension);

    if (!validMimeType || !validExtension) {
      return callback(
        new ApiError(400, "Unsupported file type", [], "UNSUPPORTED_FILE_TYPE"),
      );
    }

    callback(null, true);
  } catch (error) {
    callback(error);
  }
};

export const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,

    files: 5,

    fields: 30,
  },

  fileFilter,
});

export const calculateFileChecksum = (buffer) => {
  return crypto.createHash("sha256").update(buffer).digest("hex");
};

export const secureUploadedFiles = (req, res, next) => {
  try {
    const files = req.files
      ? Array.isArray(req.files)
        ? req.files
        : Object.values(req.files).flat()
      : req.file
        ? [req.file]
        : [];

    for (const file of files) {
      if (!file.buffer) {
        throw new ApiError(
          400,
          "Uploaded file could not be validated",
          [],
          "INVALID_UPLOAD",
        );
      }

      file.checksum = calculateFileChecksum(file.buffer);

      file.safeMetadata = {
        originalName: path.basename(file.originalname),

        mimeType: file.mimetype,

        size: file.size,

        checksum: file.checksum,

        organisationId: req.user?.organisationId || null,

        uploadedBy: req.user?.id || null,
      };
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return next(
        new ApiError(
          413,
          "Uploaded file exceeds the maximum allowed size",
          [],
          "FILE_TOO_LARGE",
        ),
      );
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return next(
        new ApiError(400, "Too many files were uploaded", [], "TOO_MANY_FILES"),
      );
    }

    return next(new ApiError(400, error.message, [], "UPLOAD_ERROR"));
  }

  next(error);
};
