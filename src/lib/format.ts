import type { TKey } from "./i18n";

export const STATUSES = ["submitted", "under_review", "assigned", "in_progress", "resolved", "rejected"] as const;
export type Status = (typeof STATUSES)[number];

export const PRIORITIES = ["low", "medium", "high", "critical"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const statusKey: Record<Status, TKey> = {
  submitted: "submitted",
  under_review: "underReview",
  assigned: "assigned",
  in_progress: "inProgress",
  resolved: "resolved",
  rejected: "rejected",
};

export const priorityKey: Record<Priority, TKey> = {
  low: "low",
  medium: "medium",
  high: "high",
  critical: "critical",
};

export function statusColor(s: Status): string {
  switch (s) {
    case "submitted":
      return "bg-secondary/15 text-secondary border-secondary/30";
    case "under_review":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "assigned":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30";
    case "in_progress":
      return "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30";
    case "resolved":
      return "bg-primary/15 text-primary border-primary/30";
    case "rejected":
      return "bg-destructive/15 text-destructive border-destructive/30";
  }
}

export function priorityColor(p: Priority): string {
  switch (p) {
    case "low":
      return "bg-muted text-muted-foreground border-border";
    case "medium":
      return "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30";
    case "high":
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    case "critical":
      return "bg-destructive/15 text-destructive border-destructive/30";
  }
}

export function fmtDate(d: string | Date | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString();
}