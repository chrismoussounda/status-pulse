import { prisma } from "@/lib/prisma";
import { getDailyBars, getUptimeWindows } from "@/lib/uptime-stats";
import { toDisplayStatus } from "@/lib/display-status";
import { HISTORY_PAGE_SIZE, pageCountFor } from "@/lib/pagination";
import type { MonitorFormValues } from "@/lib/validation/monitor";
import type { Monitor } from "@/app/generated/prisma/client";
import type { MonitorRow } from "@/components/monitor-table";

// Data for the signed-in dashboard. Every query is scoped to the owner.

export const RECENT_COUNT = 5;
// The latency chart on the monitor page uses this many checks.
const LATENCY_POINTS = 20;

export async function getDashboardRows(userId: string): Promise<MonitorRow[]> {
  const monitors = await prisma.monitor.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  const uptime = await getUptimeWindows(monitors.map((m) => m.id));

  return monitors.map((monitor) => ({
    id: monitor.id,
    name: monitor.name,
    url: monitor.url,
    isActive: monitor.isActive,
    isPublic: monitor.isPublic,
    uptimePercent: uptime.get(monitor.id)?.uptime30d ?? null,
    displayStatus: toDisplayStatus(monitor.isActive, monitor.lastStatus),
  }));
}

export async function getMonitorDetail(userId: string, id: string) {
  const monitor = await prisma.monitor.findFirst({
    where: { id, userId },
    include: {
      checks: { orderBy: { checkedAt: "desc" }, take: LATENCY_POINTS },
      incidents: { orderBy: { startedAt: "desc" }, take: RECENT_COUNT },
      _count: { select: { checks: true, incidents: true } },
    },
  });
  if (!monitor) return null;

  const [uptimeById, barsById] = await Promise.all([
    getUptimeWindows([monitor.id]),
    getDailyBars([monitor.id], 90),
  ]);
  return {
    monitor,
    uptime: uptimeById.get(monitor.id)!,
    bars: barsById.get(monitor.id) ?? [],
  };
}

export type HistoryKind = "checks" | "incidents";

export async function getHistoryPage(
  userId: string,
  id: string,
  kind: HistoryKind,
  requestedPage: number,
) {
  const monitor = await prisma.monitor.findFirst({
    where: { id, userId },
    select: { id: true, name: true, _count: { select: { checks: true, incidents: true } } },
  });
  if (!monitor) return null;

  const pageCount = pageCountFor(monitor._count[kind]);
  // A page past the end shows the last one.
  const page = Math.min(requestedPage, pageCount);
  const range = { skip: (page - 1) * HISTORY_PAGE_SIZE, take: HISTORY_PAGE_SIZE };
  const where = { monitorId: monitor.id };
  const [checks, incidents] =
    kind === "checks"
      ? [await prisma.check.findMany({ where, orderBy: { checkedAt: "desc" }, ...range }), []]
      : [[], await prisma.incident.findMany({ where, orderBy: { startedAt: "desc" }, ...range })];

  return {
    monitor: { id: monitor.id, name: monitor.name },
    checks,
    incidents,
    page,
    pageCount,
  };
}

export function toFormValues(monitor: Monitor): MonitorFormValues {
  return {
    name: monitor.name,
    url: monitor.url,
    method: monitor.method,
    expectedStatus: monitor.expectedStatus,
    intervalSeconds: monitor.intervalSeconds,
    isActive: monitor.isActive,
    isPublic: monitor.isPublic,
  };
}
