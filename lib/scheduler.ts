import { runDueChecks, type RunDueChecksResult } from "@/lib/check-runner";
import { pruneOldChecks } from "@/lib/checks/prune-old-checks";

// The shortest interval a monitor can ask for.
export const TICK_MS = 60_000;
const PRUNE_EVERY_MS = 24 * 60 * 60 * 1000;

type SchedulerDeps = {
  tickMs?: number;
  run?: () => Promise<RunDueChecksResult>;
  prune?: () => Promise<number>;
  now?: () => number;
};

export function startScheduler({
  tickMs = TICK_MS,
  run = () => runDueChecks(),
  prune = () => pruneOldChecks(),
  now = Date.now,
}: SchedulerDeps = {}): () => void {
  let running = false;
  let lastPrune = 0;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const result = await run();
      if (result.checked > 0 || result.failed > 0) {
        console.log("Checks run", result);
      }
      if (now() - lastPrune >= PRUNE_EVERY_MS) {
        lastPrune = now();
        await prune();
      }
    } catch (err) {
      console.error("Scheduled check run failed", err);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(tick, tickMs);
  void tick();
  return () => clearInterval(timer);
}
