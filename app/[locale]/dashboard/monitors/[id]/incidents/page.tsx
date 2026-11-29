import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HISTORY_PAGE_SIZE, pageCountFor, parsePage } from "@/lib/pagination";
import { IncidentList } from "@/components/monitor-history";
import { HistoryHeader } from "@/components/history-header";
import { Pager } from "@/components/pager";

export default async function MonitorIncidentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const [{ id }, query, session, t, locale] = await Promise.all([
    params,
    searchParams,
    auth(),
    getTranslations("monitorForm"),
    getLocale(),
  ]);
  const page = parsePage(query.page);

  const monitor = await prisma.monitor.findFirst({
    where: { id, userId: session!.user.id },
    select: { id: true, name: true, _count: { select: { incidents: true } } },
  });
  if (!monitor) notFound();

  const pageCount = pageCountFor(monitor._count.incidents);
  const incidents = await prisma.incident.findMany({
    where: { monitorId: monitor.id },
    orderBy: { startedAt: "desc" },
    skip: (page - 1) * HISTORY_PAGE_SIZE,
    take: HISTORY_PAGE_SIZE,
  });
  const basePath = `/dashboard/monitors/${monitor.id}`;

  return (
    <div className="flex flex-col gap-6">
      <HistoryHeader
        backHref={basePath}
        backLabel={t("backToMonitor")}
        title={t("allIncidents")}
        subtitle={monitor.name}
      />
      {incidents.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noIncidents")}</p>
      ) : (
        <IncidentList incidents={incidents} locale={locale} />
      )}
      <Pager
        basePath={`${basePath}/incidents`}
        page={page}
        pageCount={pageCount}
        labels={{
          previous: t("previous"),
          next: t("next"),
          page: t("pageOf", { page, total: pageCount }),
        }}
      />
    </div>
  );
}
