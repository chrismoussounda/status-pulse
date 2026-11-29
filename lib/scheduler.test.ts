import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { startScheduler } from "@/lib/scheduler";

const result = { checked: 1, skipped: 0, failed: 0 };

describe("startScheduler", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("runs the checks at once, then every tick", async () => {
    const run = vi.fn().mockResolvedValue(result);
    const stop = startScheduler({ tickMs: 1000, run, prune: vi.fn().mockResolvedValue(0) });

    await vi.advanceTimersByTimeAsync(0);
    expect(run).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(run).toHaveBeenCalledTimes(3);
    stop();
  });

  it("never starts a tick while the previous one is still running", async () => {
    let finish: (value: typeof result) => void = () => {};
    const run = vi.fn(() => new Promise<typeof result>((resolve) => (finish = resolve)));
    const stop = startScheduler({ tickMs: 1000, run, prune: vi.fn().mockResolvedValue(0) });

    await vi.advanceTimersByTimeAsync(3000);
    expect(run).toHaveBeenCalledTimes(1);
    finish(result);
    await vi.advanceTimersByTimeAsync(1000);
    expect(run).toHaveBeenCalledTimes(2);
    stop();
  });

  it("keeps going after a failed tick", async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error("db down")).mockResolvedValue(result);
    const stop = startScheduler({ tickMs: 1000, run, prune: vi.fn().mockResolvedValue(0) });

    await vi.advanceTimersByTimeAsync(1000);
    expect(run).toHaveBeenCalledTimes(2);
    expect(console.error).toHaveBeenCalledOnce();
    stop();
  });

  it("prunes old checks once a day, not every tick", async () => {
    let clock = 24 * 60 * 60 * 1000;
    const prune = vi.fn().mockResolvedValue(0);
    const stop = startScheduler({
      tickMs: 1000,
      run: vi.fn().mockResolvedValue(result),
      prune,
      now: () => clock,
    });

    await vi.advanceTimersByTimeAsync(5000);
    expect(prune).toHaveBeenCalledTimes(1);
    clock += 24 * 60 * 60 * 1000;
    await vi.advanceTimersByTimeAsync(1000);
    expect(prune).toHaveBeenCalledTimes(2);
    stop();
  });
});
