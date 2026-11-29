// On Vercel, an external cron calls /api/cron/run-checks instead.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.RUN_SCHEDULER !== "true") return;
  const { startScheduler } = await import("@/lib/scheduler");
  startScheduler();
}
