import { getTranslations } from "next-intl/server";

import { auth } from "@/lib/auth";
import { getDashboardRows } from "@/lib/queries/monitors";
import { MonitorTable } from "@/components/monitor-table";
import { MonitorCreateButton } from "@/components/monitor-create-button";

export default async function DashboardPage() {
  const [session, t] = await Promise.all([auth(), getTranslations("dashboard")]);
  const rows = await getDashboardRows(session!.user.id);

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
