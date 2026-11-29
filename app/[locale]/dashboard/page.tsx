import { getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUptimeWindows } from "@/lib/uptime-stats";
import { toDisplayStatus } from "@/lib/display-status";
import { MonitorTable, type MonitorRow } from "@/components/monitor-table";
import { MonitorCreateButton } from "@/components/monitor-create-button";

export default async function DashboardPage() {
  const [session, t] = await Promise.all([auth(), getTranslations("dashboard")]);
  const userId = session!.user.id;

  const monitors = await prisma.monitor.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  const uptime = await getUptimeWindows(monitors.map((m) => m.id));

  const rows: MonitorRow[] = monitors.map((monitor) => ({
    id: monitor.id,
    name: monitor.name,
    url: monitor.url,
    isActive: monitor.isActive,
    isPublic: monitor.isPublic,
    uptimePercent: uptime.get(monitor.id)?.uptime30d ?? null,
    displayStatus: toDisplayStatus(monitor.isActive, monitor.lastStatus),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <MonitorCreateButton label={t("newMonitor")} />
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
          <MonitorCreateButton label={t("emptyCta")} variant="outline" />
        </div>
      ) : (
        <MonitorTable monitors={rows} />
      )}
    </div>
  );
}
