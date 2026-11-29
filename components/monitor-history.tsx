import { formatTimestamp } from "@/lib/format-timestamp";
import { MonitorStatusBadge } from "@/components/monitor-status-badge";

type CheckItem = {
  id: string;
  checkedAt: Date;
  status: string;
  latencyMs: number | null;
  error?: string | null;
};

type IncidentItem = {
  id: string;
  startedAt: Date;
  resolvedAt: Date | null;
  cause: string | null;
};

const LIST = "flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border";

export function CheckList({
  checks,
  locale,
  showErrors = false,
}: {
  checks: CheckItem[];
  locale: string;
  showErrors?: boolean;
}) {
  return (
    <ul className={LIST}>
      {checks.map((check) => (
        <li key={check.id} className="flex flex-col gap-1 px-4 py-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">
              {formatTimestamp(check.checkedAt, locale)}
            </span>
            <span className="flex items-center gap-3">
              {check.latencyMs != null ? (
                <span className="text-muted-foreground">{check.latencyMs}ms</span>
              ) : null}
              <MonitorStatusBadge status={check.status === "UP" ? "up" : "down"} />
            </span>
          </div>
          {showErrors && check.error ? (
            <span className="text-xs break-words text-destructive">{check.error}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function IncidentList({ incidents, locale }: { incidents: IncidentItem[]; locale: string }) {
  return (
    <ul className={LIST}>
      {incidents.map((incident) => (
        <li key={incident.id} className="flex flex-col gap-1 px-4 py-2.5 text-sm">
          <span className="font-medium">
            {formatTimestamp(incident.startedAt, locale)}
            {incident.resolvedAt ? ` – ${formatTimestamp(incident.resolvedAt, locale)}` : ""}
          </span>
          {incident.cause ? (
            <span className="break-words text-muted-foreground">{incident.cause}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
