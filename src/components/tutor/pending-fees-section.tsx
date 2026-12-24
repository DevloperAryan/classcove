import Link from "next/link";
import { Wallet } from "lucide-react";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { StatusPill } from "@/components/status-pill";
import { StudentRow } from "@/components/student-row";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDateShort, formatINR } from "@/lib/format";
import type { DashboardPendingFeeItem } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export interface PendingFeesSectionProps {
  fees: readonly DashboardPendingFeeItem[];
}

/**
 * Displays top pending fee balances as stacked StudentRow cards on mobile and a compact divided card on desktop.
 */
export function PendingFeesSection({ fees }: PendingFeesSectionProps) {
  const visibleFees = fees.slice(0, 3);

  return (
    <section className="flex h-full flex-col gap-3 md:gap-4">
      <div className="md:hidden">
        <SectionHeader
          title="Pending Fees"
          actionHref="/tutor/fees"
          actionContext="pending fees"
        />
      </div>

      {fees.length === 0 ? (
        <div className="flex h-full flex-col gap-3">
          <div className="hidden md:block">
            <SectionHeader
              title="Pending Fees"
              actionHref="/tutor/fees"
              actionContext="pending fees"
            />
          </div>
          <EmptyState
            icon={<Wallet className="size-6" />}
            tone="peach"
            title="All fees are up to date"
            description="No students currently have pending offline fee balances."
            action={{
              label: "Open Fees Tracker",
              href: "/tutor/fees",
            }}
          />
        </div>
      ) : (
        <>
          {/* Mobile (< 768px): stacked StudentRow list */}
          <div className="flex flex-col gap-2.5 md:hidden">
            {visibleFees.map((item) => (
              <StudentRow
                key={item.feeId}
                name={item.studentName}
                initials={item.studentInitials}
                avatarSrc={item.studentAvatarUrl}
                meta={`${formatINR(item.pendingAmount)} · ${item.batchCode}`}
                feeStatus={item.status}
                href={item.href}
              />
            ))}
          </div>

          {/* Tablet & Desktop (>= 768px): unified elevated surface card matching desktop screenshot */}
          <Card
            variant="elevated"
            className="hidden h-full gap-2 rounded-2xl p-5 py-5 md:flex"
          >
            <SectionHeader
              title="Pending Fees"
              actionHref="/tutor/fees"
              actionContext="pending fees"
              className="mb-1"
            />

            <ul className="flex flex-col divide-y divide-outline/60">
              {visibleFees.map((item) => (
                <li key={item.feeId}>
                  <Link
                    href={item.href}
                    prefetch={true}
                    className="-mx-2 flex min-h-14 items-center justify-between gap-3 rounded-sm px-2 py-3 transition-colors duration-[var(--duration-state-change)] ease-state-change hover:bg-surface-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar size="lg" className="shrink-0">
                        {item.studentAvatarUrl && (
                          <AvatarImage src={item.studentAvatarUrl} alt="" />
                        )}
                        <AvatarFallback>{item.studentInitials}</AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <p className="truncate text-label-lg text-on-surface">
                          {item.studentName}
                        </p>
                        <p className="truncate text-body-md text-on-surface-muted tabular-nums">
                          {item.dueDate
                            ? `${item.batchName} · Due ${formatDateShort(item.dueDate)}`
                            : item.batchName}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                      <StatusPill status={item.status} />
                      <span
                        className={cn(
                          "whitespace-nowrap text-label-lg font-semibold tabular-nums",
                          item.status === "unpaid"
                            ? "text-status-unpaid"
                            : "text-status-partial"
                        )}
                      >
                        {formatINR(item.pendingAmount)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </section>
  );
}
