import { useI18n } from "@/lib/i18n";
import { priorityColor, priorityKey, statusColor, statusKey, type Priority, type Status } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: Status }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", statusColor(status))}>
      {t(statusKey[status])}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", priorityColor(priority))}>
      {t(priorityKey[priority])}
    </span>
  );
}