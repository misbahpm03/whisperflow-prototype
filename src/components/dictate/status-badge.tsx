import { Badge } from "@/components/ui/badge";
import type { HistoryStatus } from "@/lib/store";

export const STATUS_LABEL: Record<HistoryStatus, string> = {
  inserted: "Inserted",
  "not inserted": "Not inserted",
  "needs retry": "Needs retry",
  retrying: "Retrying",
  offline: "Offline, will retry",
  "will retry": "Will retry",
  retried: "Inserted to History",
};

/** One badge per history status; on Dictate an inserted entry names its app. */
export function StatusBadge({ status, appLabel }: { status: HistoryStatus; appLabel?: string }) {
  const tone = status === "inserted" || status === "retried" ? "success" : "amber";
  return (
    <Badge variant={tone} className="h-6 px-2.5">
      {status === "inserted" && appLabel ? `Inserted in ${appLabel}` : STATUS_LABEL[status]}
    </Badge>
  );
}
