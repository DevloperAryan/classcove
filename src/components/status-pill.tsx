import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type FeeStatus = "paid" | "partial" | "unpaid" | "unset";

const STATUS_META: Record<
  FeeStatus,
  { label: string; classes: string }
> = {
  paid: {
    label: "Paid",
    classes: "bg-status-paid-bg text-status-paid",
  },
  partial: {
    label: "Partial",
    classes: "bg-status-partial-bg text-status-partial",
  },
  unpaid: {
    label: "Unpaid",
    classes: "bg-status-unpaid-bg text-status-unpaid",
  },
  unset: {
    label: "Not Set",
    classes: "bg-status-unset-bg text-status-unset",
  },
};

export interface StatusPillProps {
  status: FeeStatus;
  className?: string;
}

/**
 * Semantic fee status pill strictly reserved for fee states (always displays text label).
 */
export function StatusPill({ status, className }: StatusPillProps) {
  const meta = STATUS_META[status];

  return (
    <Badge
      variant="ghost"
      className={cn(
        "shrink-0 rounded-full border-transparent px-3 py-1 text-label-sm font-semibold",
        meta.classes,
        className
      )}
    >
      {meta.label}
    </Badge>
  );
}
