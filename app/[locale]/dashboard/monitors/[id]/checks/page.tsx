import { MonitorHistoryPage, type HistoryPageProps } from "@/components/monitor-history-page";

export default function MonitorChecksPage(props: HistoryPageProps) {
  return <MonitorHistoryPage kind="checks" {...props} />;
}
