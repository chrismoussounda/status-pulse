import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { getMonitorDetail, RECENT_COUNT, toFormValues } from "@/lib/queries/monitors";
import { toDisplayStatus } from "@/lib/display-status";
import { getLatencySeries } from "@/lib/latency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonitorStatusBadge } from "@/components/monitor-status-badge";
import { CheckList, IncidentList } from "@/components/monitor-history";
import { HistorySection } from "@/components/history-section";
import { PageHeader } from "@/components/page-header";
import { UptimeBars } from "@/components/uptime-bars";
import { MonitorActions } from "@/components/monitor-actions";
import { LatencySparkline } from "@/components/latency-sparkline";

export default async function MonitorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [session, t, locale] = await Promise.all([
    auth(),
    getTranslations("monitorForm"),
    getLocale(),
  ]);

  const detail = await getMonitorDetail(session!.user.id, id);
  if (!detail) notFound();
  const { monitor, uptime, bars } = detail;
  const displayStatus = toDisplayStatus(monitor.isActive, monitor.lastStatus);
  const latencyPoints = getLatencySeries([...monitor.checks].reverse());

  const formatPercent = (value: number | null) => (value === null ? t("noData") : `${value}%`);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        backHref="/dashboard"
        backLabel={t("backToDashboard")}
        title={monitor.name}
        subtitle={monitor.url}
        actions={
          <MonitorActions id={monitor.id} name={monitor.name} values={toFormValues(monitor)} />
        }
      />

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
          <UptimeBars bars={bars} />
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
          <IncidentList incidents={monitor.incidents} locale={locale} ongoingLabel={t("ongoing")} />
        )}
      </HistorySection>
    </div>
  );
}
