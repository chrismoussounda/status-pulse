import { MonitorHistoryPage, type HistoryPageProps } from "@/components/monitor-history-page";

export default function MonitorIncidentsPage(props: HistoryPageProps) {
  return <MonitorHistoryPage kind="incidents" {...props} />;
}
