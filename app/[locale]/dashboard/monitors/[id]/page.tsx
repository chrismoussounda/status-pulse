import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeftIcon } from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDailyBars, getUptimeWindows } from "@/lib/uptime-stats";
import { toDisplayStatus } from "@/lib/display-status";
import { getLatencySeries } from "@/lib/latency";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonitorStatusBadge } from "@/components/monitor-status-badge";
import { CheckList, IncidentList } from "@/components/monitor-history";
import { UptimeBars } from "@/components/uptime-bars";
import { MonitorActions } from "@/components/monitor-actions";
import { LatencySparkline } from "@/components/latency-sparkline";

const RECENT_COUNT = 5;

function HistorySection({
  title,
  viewAllHref,
  viewAllLabel,
  hasMore,
  children,
}: {
  title: string;
  viewAllHref: string;
  viewAllLabel: string;
  hasMore: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-medium">{title}</h2>
        {hasMore ? (
          <Link
            href={viewAllHref}
            className="text-sm text-muted-foreground hover:text-foreground hover:underline"
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default async function MonitorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [session, t, locale] = await Promise.all([
    auth(),
    getTranslations("monitorForm"),
    getLocale(),
  ]);
  const userId = session!.user.id;

  const monitor = await prisma.monitor.findFirst({
    where: { id, userId },
    include: {
      // 20 for the latency chart; the list shows the first 5.
      checks: { orderBy: { checkedAt: "desc" }, take: 20 },
      incidents: { orderBy: { startedAt: "desc" }, take: RECENT_COUNT },
      _count: { select: { checks: true, incidents: true } },
    },
  });
  if (!monitor) notFound();

  const [uptimeById, barsById] = await Promise.all([
    getUptimeWindows([monitor.id]),
    getDailyBars([monitor.id], 90),
  ]);
  const uptime = uptimeById.get(monitor.id)!;
  const displayStatus = toDisplayStatus(monitor.isActive, monitor.lastStatus);
  const latencyPoints = getLatencySeries([...monitor.checks].reverse());

  const formatPercent = (value: number | null) => (value === null ? t("noData") : `${value}%`);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-2">
          <Link
            href="/dashboard"
            aria-label={t("backToDashboard")}
            title={t("backToDashboard")}
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className: "-ml-2 shrink-0",
            })}
          >
            <ArrowLeftIcon className="size-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-semibold tracking-tight break-words">
              {monitor.name}
            </h1>
            <p className="text-sm break-all text-muted-foreground">{monitor.url}</p>
          </div>
        </div>
        <MonitorActions
          id={monitor.id}
          name={monitor.name}
          values={{
            name: monitor.name,
            url: monitor.url,
            method: monitor.method,
            expectedStatus: monitor.expectedStatus,
            intervalSeconds: monitor.intervalSeconds,
            isActive: monitor.isActive,
            isPublic: monitor.isPublic,
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("detailTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MonitorStatusBadge status={displayStatus} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("uptime24h")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatPercent(uptime.uptime24h)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("uptime7d")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatPercent(uptime.uptime7d)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("uptime30d")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatPercent(uptime.uptime30d)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("dailyUptime")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <UptimeBars bars={barsById.get(monitor.id) ?? []} />
        </CardContent>
      </Card>

      {latencyPoints.length >= 2 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("latency")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LatencySparkline points={latencyPoints} />
          </CardContent>
        </Card>
      ) : null}

      <HistorySection
        title={t("recentChecks")}
        viewAllHref={`/dashboard/monitors/${monitor.id}/checks`}
        viewAllLabel={t("viewAll", { count: monitor._count.checks })}
        hasMore={monitor._count.checks > RECENT_COUNT}
      >
        {monitor.checks.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noChecks")}</p>
        ) : (
          <CheckList checks={monitor.checks.slice(0, RECENT_COUNT)} locale={locale} />
        )}
      </HistorySection>

      <HistorySection
        title={t("incidentHistory")}
        viewAllHref={`/dashboard/monitors/${monitor.id}/incidents`}
        viewAllLabel={t("viewAll", { count: monitor._count.incidents })}
        hasMore={monitor._count.incidents > RECENT_COUNT}
      >
        {monitor.incidents.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noIncidents")}</p>
        ) : (
          <IncidentList incidents={monitor.incidents} locale={locale} />
        )}
      </HistorySection>
    </div>
  );
}
