import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { parsePage } from "@/lib/pagination";
import { getHistoryPage, type HistoryKind } from "@/lib/queries/monitors";
import { CheckList, IncidentList } from "@/components/monitor-history";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";

export type HistoryPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

// The "View all" page for a monitor's checks or incidents, 50 per page.
export async function MonitorHistoryPage({
  kind,
  params,
  searchParams,
}: HistoryPageProps & { kind: HistoryKind }) {
  const [{ id }, query, session, t, locale] = await Promise.all([
    params,
    searchParams,
    auth(),
    getTranslations("monitorForm"),
    getLocale(),
  ]);
  const history = await getHistoryPage(session!.user.id, id, kind, parsePage(query.page));
  if (!history) notFound();
  const { monitor, checks, incidents, page, pageCount } = history;
  const basePath = `/dashboard/monitors/${monitor.id}`;
  const isEmpty = kind === "checks" ? checks.length === 0 : incidents.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        backHref={basePath}
        backLabel={t("backToMonitor")}
        title={t(kind === "checks" ? "allChecks" : "allIncidents")}
        subtitle={monitor.name}
      />
      {isEmpty ? (
        <p className="text-sm text-muted-foreground">
          {t(kind === "checks" ? "noChecks" : "noIncidents")}
        </p>
      ) : kind === "checks" ? (
        <CheckList checks={checks} locale={locale} showErrors />
      ) : (
        <IncidentList incidents={incidents} locale={locale} ongoingLabel={t("ongoing")} />
      )}
      <Pager
        basePath={`${basePath}/${kind}`}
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
