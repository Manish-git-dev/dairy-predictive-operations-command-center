// Reporting service placeholder.
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const EXPORT_DIRECTORY = process.env.EXPORT_DIRECTORY || "uploads/exports";

const ensureExportDirectory = async () => {
  await fs.mkdir(EXPORT_DIRECTORY, {
    recursive: true,
  });
};

const safeFilename = (value) => value.replace(/[^a-zA-Z0-9_-]/g, "_");

export const exportJSON = async ({ reportName, data }) => {
  await ensureExportDirectory();

  const filename = `${safeFilename(reportName)}-${Date.now()}.json`;

  const filepath = path.join(EXPORT_DIRECTORY, filename);

  const content = JSON.stringify(data, null, 2);

  await fs.writeFile(filepath, content, "utf8");

  return {
    filename,
    filepath,

    checksum: crypto.createHash("sha256").update(content).digest("hex"),
  };
};

const escapeCSV = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue =
    typeof value === "object" ? JSON.stringify(value) : String(value);

  return `"${stringValue.replace(/"/g, '""')}"`;
};

export const exportCSV = async ({ reportName, rows }) => {
  await ensureExportDirectory();

  if (!rows.length) {
    throw new Error("There is no data to export");
  }

  const columns = Object.keys(rows[0]);

  const content = [
    columns.map(escapeCSV).join(","),

    ...rows.map((row) =>
      columns.map((column) => escapeCSV(row[column])).join(","),
    ),
  ].join("\n");

  const filename = `${safeFilename(reportName)}-${Date.now()}.csv`;

  const filepath = path.join(EXPORT_DIRECTORY, filename);

  await fs.writeFile(filepath, content, "utf8");

  return {
    filename,
    filepath,

    checksum: crypto.createHash("sha256").update(content).digest("hex"),
  };
};

export default {
  exportJSON,
  exportCSV,
};
