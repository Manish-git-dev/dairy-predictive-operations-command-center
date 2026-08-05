import * as reportService from "../services/reports/reportService.js";

let running = false;

export const runReportScheduleJob = async () => {
  if (running) {
    console.warn("[ReportScheduleJob] Previous execution is still running.");

    return;
  }

  running = true;

  try {
    const schedules = await reportService.getDueReportSchedules();

    let generated = 0;
    let failed = 0;

    for (const schedule of schedules) {
      try {
        await reportService.generateScheduledReport(schedule);

        await reportService.markScheduleExecuted(schedule.id);

        generated += 1;
      } catch (error) {
        failed += 1;

        console.error(
          `[ReportScheduleJob] Schedule ${schedule.id} failed:`,
          error.message,
        );

        await reportService.recordScheduleFailure(schedule.id, error.message);
      }
    }

    const result = {
      schedulesFound: schedules.length,
      generated,
      failed,
      completedAt: new Date().toISOString(),
    };

    console.log("[ReportScheduleJob] Completed.", result);

    return result;
  } catch (error) {
    console.error("[ReportScheduleJob] Failed:", error);

    throw error;
  } finally {
    running = false;
  }
};

export const startReportScheduleJob = (intervalMinutes = 15) => {
  const intervalMs = intervalMinutes * 60 * 1000;

  return setInterval(() => {
    runReportScheduleJob().catch(() => {});
  }, intervalMs);
};
