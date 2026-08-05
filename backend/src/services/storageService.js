// Domain service placeholder.
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import Attachment from "../models/Attachment.js";

const UPLOAD_DIRECTORY = process.env.UPLOAD_DIRECTORY || "uploads";

const sanitizeFilename = (filename) => {
  const extension = path.extname(filename);

  const base = path
    .basename(filename, extension)
    .replace(/[^a-zA-Z0-9_-]/g, "_");

  return `${base}${extension.toLowerCase()}`;
};

const generateStorageName = (originalName) => {
  const random = crypto.randomBytes(16).toString("hex");

  return `${Date.now()}-${random}-${sanitizeFilename(originalName)}`;
};

export const storeFile = async ({
  organisationId,
  userId,
  entityType,
  entityId,
  file,
}) => {
  if (!file?.buffer) {
    throw new Error("File buffer is required");
  }

  const organisationDirectory = path.join(
    UPLOAD_DIRECTORY,
    String(organisationId),
  );

  await fs.mkdir(organisationDirectory, {
    recursive: true,
  });

  const storageName = generateStorageName(file.originalname);

  const filepath = path.join(organisationDirectory, storageName);

  await fs.writeFile(filepath, file.buffer);

  const checksum =
    file.checksum ||
    crypto.createHash("sha256").update(file.buffer).digest("hex");

  try {
    const attachment = await Attachment.create({
      organisationId,
      entityType,
      entityId,

      originalName: file.originalname,

      mimeType: file.mimetype,

      fileSize: file.size,

      checksum,

      storageReference: filepath,

      storageVersion: "1",

      accessPolicy: "PRIVATE",

      uploadedBy: userId,
    });

    return attachment;
  } catch (error) {
    await fs.unlink(filepath).catch(() => {});

    throw error;
  }
};

export const deleteStoredFile = async (storageReference) => {
  /*
   * Physical deletion should normally
   * only happen through retention rules.
   *
   * Application users should soft-delete
   * attachment metadata instead.
   */

  await fs.unlink(storageReference);
};

export default {
  storeFile,
  deleteStoredFile,
};
