import * as storageService from "../services/storageService.js";
import * as auditService from "../services/auditService.js";

let running = false;

export const runCleanupArchiveJob = async () => {
  if (running) {
    console.warn("[CleanupArchiveJob] Previous execution is still running.");

    return;
  }

  running = true;

  const startedAt = new Date();

  try {
    console.log(`[CleanupArchiveJob] Started at ${startedAt.toISOString()}`);

    const expiredTemporaryFiles =
      await storageService.findExpiredTemporaryFiles();

    let filesRemoved = 0;
    let fileFailures = 0;

    for (const file of expiredTemporaryFiles) {
      try {
        await storageService.deleteTemporaryFile(file);

        filesRemoved += 1;
      } catch (error) {
        fileFailures += 1;

        console.error(
          `[CleanupArchiveJob] Unable to remove ${file.id}:`,
          error.message,
        );
      }
    }

    const archiveResult = await storageService.archiveEligibleHistoricalData();

    /*
     * Audit records are append-only.
     * This cleanup process must never directly
     * modify/delete protected audit history.
     */
    await auditService.recordSystemEvent({
      action: "ARCHIVE_JOB",
      outcome: "SUCCESS",
      metadata: {
        filesRemoved,
        fileFailures,
        archiveResult,
      },
    });

    const result = {
      filesRemoved,
      fileFailures,
      archivedRecords: archiveResult?.archivedRecords ?? 0,
      completedAt: new Date().toISOString(),
    };

    console.log("[CleanupArchiveJob] Completed.", result);

    return result;
  } catch (error) {
    console.error("[CleanupArchiveJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startCleanupArchiveJob = (intervalHours = 24) => {
  const intervalMs = intervalHours * 60 * 60 * 1000;

  return setInterval(() => {
    runCleanupArchiveJob().catch(() => {});
  }, intervalMs);
};
