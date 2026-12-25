"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Calendar,
  CheckCircle2,
  ChevronRight,
  IndianRupee,
  MoreHorizontal,
  Pencil,
  ReceiptText,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { FormSheet } from "@/components/form-sheet";
import { PageHeader } from "@/components/page-header";
import { ProgressBar } from "@/components/progress-bar";
import { StatusPill } from "@/components/status-pill";
import { AddPaymentSheet } from "@/components/tutor/fees/add-payment-sheet";
import { EditFeeSheet } from "@/components/tutor/fees/edit-fee-sheet";
import { FeeDetailSkeleton } from "@/components/tutor/fees/fees-skeletons";
import { useFeesDemo } from "@/components/tutor/fees/fees-store";
import { VoidPaymentSheet } from "@/components/tutor/fees/void-payment-sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  computeFeeProgressPct,
  computeFeeSummary,
} from "@/lib/calculations";
import {
  formatDateFull,
  formatDateShort,
  formatINR,
  getInitials,
} from "@/lib/format";
import {
  SAMPLE_TODAY,
  getBatchTone,
  type FeePaymentRecord,
} from "@/lib/sample-data";
import { cn } from "@/lib/utils";

export interface FeeDetailViewProps {
  feeId: string;
}

/**
 * Fee Detail screen (`/tutor/fees/[feeId]`).
 * Matches `fee_detail_light/dark` below 1024px with a sticky mobile action bar,
 * and uses a self-designed 2-column summary + audit ledger layout on desktop.
 */
export function FeeDetailView({ feeId }: FeeDetailViewProps) {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const { students, batches, feeRecords, feePayments, markAsPaid } =
    useFeesDemo();

  const [addPaymentOpen, setAddPaymentOpen] = React.useState(false);
  const [addPaymentPending, setAddPaymentPending] = React.useState<number | null>(null);
  const [markPaidOpen, setMarkPaidOpen] = React.useState(false);
  const [markPaidAmount, setMarkPaidAmount] = React.useState<number | null>(null);
  const [editFeeOpen, setEditFeeOpen] = React.useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = React.useState(false);
  const [voidSheetOpen, setVoidSheetOpen] = React.useState(false);
  const [voidTarget, setVoidTarget] = React.useState<FeePaymentRecord | null>(
    null
  );
  const clearAddPaymentTimerRef = React.useRef<number | null>(null);
  const clearMarkPaidTimerRef = React.useRef<number | null>(null);
  const clearVoidTargetTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (clearAddPaymentTimerRef.current !== null) {
        window.clearTimeout(clearAddPaymentTimerRef.current);
      }
      if (clearMarkPaidTimerRef.current !== null) {
        window.clearTimeout(clearMarkPaidTimerRef.current);
      }
      if (clearVoidTargetTimerRef.current !== null) {
        window.clearTimeout(clearVoidTargetTimerRef.current);
      }
    };
  }, []);

  const record = React.useMemo(
    () => feeRecords.find((item) => item.id === feeId),
    [feeRecords, feeId]
  );

  const student = React.useMemo(
    () =>
      record ? students.find((item) => item.id === record.studentId) : undefined,
    [students, record]
  );

  const batch = React.useMemo(
    () =>
      record ? batches.find((item) => item.id === record.batchId) : undefined,
    [batches, record]
  );

  const payments = React.useMemo(() => {
    if (!record) return [];
    return feePayments
      .filter((payment) => payment.feeRecordId === record.id)
      .sort(
        (a, b) =>
          b.paidAt.localeCompare(a.paidAt) || b.id.localeCompare(a.id)
      );
  }, [feePayments, record]);

  const summary = React.useMemo(
    () => (record ? computeFeeSummary(record, feePayments) : null),
    [record, feePayments]
  );

  if (stateParam === "loading") {
    return <FeeDetailSkeleton />;
  }

  if (!record || !summary) {
    return (
      <>
        <PageHeader
          backHref="/tutor/fees"
          backLabel="Back to Fees Tracker"
          eyebrow="Fees Tracker"
          title="Fee Record Not Found"
          subtitle="This fee entry does not exist or may have been moved."
        />

        <EmptyState
          icon={<ReceiptText className="size-6" />}
          tone="lavender"
          title="Fee record not found"
          description="Return to Fees Tracker to view all active student fee ledgers."
          action={{
            label: "Back to Fees Tracker",
            href: "/tutor/fees",
          }}
        />
      </>
    );
  }

  const studentName = student?.name ?? "Student";
  const studentInitials = getInitials(studentName);
  const batchCode = batch?.code ?? "";
  const batchTone = batch ? getBatchTone(batch.id) : "subtle";
  const isUnset = summary.status === "unset";
  const isPaid = summary.status === "paid";
  const canRecordPayment = !isUnset && summary.pendingAmount > 0;
  const progressPct = computeFeeProgressPct(
    summary.paidTotal,
    summary.totalAmount
  );
  const isOverdue =
    summary.pendingAmount > 0 &&
    record.dueDate !== null &&
    record.dueDate < SAMPLE_TODAY;

  const openAddPaymentSheet = () => {
    if (clearAddPaymentTimerRef.current !== null) {
      window.clearTimeout(clearAddPaymentTimerRef.current);
      clearAddPaymentTimerRef.current = null;
    }
    setAddPaymentPending(summary.pendingAmount);
    setAddPaymentOpen(true);
  };

  const openVoidSheet = (payment: FeePaymentRecord) => {
    if (clearVoidTargetTimerRef.current !== null) {
      window.clearTimeout(clearVoidTargetTimerRef.current);
      clearVoidTargetTimerRef.current = null;
    }
    setVoidTarget(payment);
    setVoidSheetOpen(true);
  };

  const openMarkPaidDialog = () => {
    if (clearMarkPaidTimerRef.current !== null) {
      window.clearTimeout(clearMarkPaidTimerRef.current);
      clearMarkPaidTimerRef.current = null;
    }
    setMarkPaidAmount(summary.pendingAmount);
    setMarkPaidOpen(true);
  };

  const handleConfirmMarkPaid = () => {
    const result = markAsPaid(record.id, "Cash");
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setMarkPaidOpen(false);
    toast.success(
      `Marked ${studentName} as Paid (${formatINR(result.data.amount)} recorded)`
    );
  };

  const identityBlock = (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-12 shrink-0 md:size-14">
          {student?.avatarUrl && (
            <AvatarImage src={student.avatarUrl} alt={studentName} />
          )}
          <AvatarFallback className="bg-pastel-lavender text-label-lg font-bold text-on-pastel-lavender">
            {studentInitials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          {student ? (
            <Link
              href={`/tutor/students/${student.id}`}
              prefetch={true}
              className="block truncate rounded-sm text-title-md font-bold text-on-background underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring md:text-title-lg"
            >
              {studentName}
            </Link>
          ) : (
            <h1 className="truncate text-title-md font-bold text-on-background md:text-title-lg">
              {studentName}
            </h1>
          )}
          <p className="text-body-md text-on-surface-muted">
            {batchCode ? `${batchCode} · ${record.title}` : record.title}
          </p>
        </div>
      </div>
      <StatusPill status={summary.status} />
    </div>
  );

  const heroBalanceCard = (
    <Card
      variant="pastel"
      tone="lavender"
      className="gap-4 rounded-2xl p-5 py-5 md:p-6"
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-body-md opacity-85">
            {isUnset
              ? "Fee Not Configured"
              : isPaid
                ? "Balance Settled"
                : "Pending Balance"}
          </span>
          {isOverdue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/70 px-2.5 py-0.5 text-label-sm font-semibold text-on-surface dark:bg-surface/60">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Overdue</span>
            </span>
          )}
        </div>

        <p className="text-display-lg font-extrabold tracking-tight tabular-nums">
          {isUnset
            ? "Not Set"
            : isPaid
              ? formatINR(0)
              : formatINR(summary.pendingAmount)}
        </p>
      </div>

      {isUnset ? (
        <div className="flex flex-col gap-3">
          <p className="text-body-md opacity-85">
            No total fee amount or due date has been configured for this record
            yet.
          </p>
          <Button
            type="button"
            onClick={() => setEditFeeOpen(true)}
            className="w-full sm:w-auto"
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>Set Fee Amount</span>
          </Button>
        </div>
      ) : (
        <>
          <ProgressBar
            value={progressPct}
            max={100}
            tone="mint"
            trackTone="frosted"
            size="sm"
            label={`${progressPct}% collected`}
            valueText={`${formatINR(summary.paidTotal)} paid`}
            ariaLabel={`${studentName} fee collection progress`}
          />

          <dl className="grid grid-cols-3 gap-2 border-t border-on-pastel-lavender/15 pt-3 text-label-sm dark:border-white/15">
            <div>
              <dt className="opacity-75">Total</dt>
              <dd className="mt-0.5 font-bold whitespace-nowrap tabular-nums">
                {formatINR(summary.totalAmount ?? 0)}
              </dd>
            </div>
            <div>
              <dt className="opacity-75">Paid</dt>
              <dd className="mt-0.5 font-bold whitespace-nowrap tabular-nums">
                {formatINR(summary.paidTotal)}
              </dd>
            </div>
            <div>
              <dt className="opacity-75">Due</dt>
              <dd className="mt-0.5 font-bold whitespace-nowrap tabular-nums">
                {record.dueDate ? formatDateShort(record.dueDate) : "—"}
              </dd>
            </div>
          </dl>
        </>
      )}
    </Card>
  );

  const ledgerBreakdownCard = (
    <Card
      variant="elevated"
      className="hidden gap-4 rounded-2xl p-5 py-5 lg:flex"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-label-lg font-bold text-on-surface">
          Ledger Summary
        </h2>
        {batchCode && (
          <Chip variant="batch" tone={batchTone}>
            {batchCode}
          </Chip>
        )}
      </div>

      <dl className="flex flex-col divide-y divide-outline/60 text-body-md">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Total Amount</dt>
          <dd className="font-semibold text-on-surface tabular-nums">
            {summary.totalAmount !== null ? formatINR(summary.totalAmount) : "Not Set"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Collected</dt>
          <dd className="font-semibold text-on-surface tabular-nums">
            {formatINR(summary.paidTotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Pending</dt>
          <dd className="font-bold text-on-surface tabular-nums">
            {isUnset ? "—" : formatINR(summary.pendingAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Due Date</dt>
          <dd className="font-medium text-on-surface tabular-nums">
            {record.dueDate ? formatDateFull(record.dueDate) : "Not Set"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Last Payment</dt>
          <dd className="font-medium text-on-surface tabular-nums">
            {summary.lastPaymentDate
              ? formatDateFull(summary.lastPaymentDate)
              : "None yet"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-on-surface-muted">Entries</dt>
          <dd className="text-label-sm font-medium text-on-surface tabular-nums">
            {`${summary.validPaymentCount} valid`}
            {summary.voidedPaymentCount > 0
              ? ` · ${summary.voidedPaymentCount} voided`
              : ""}
          </dd>
        </div>
      </dl>

      {student && (
        <Link
          href={`/tutor/students/${student.id}`}
          prefetch={true}
          className="inline-flex min-h-11 items-center justify-between gap-2 rounded-md border border-outline/70 bg-surface-subtle/50 px-3.5 py-2.5 text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="inline-flex items-center gap-2">
            <User className="size-4 text-on-surface-muted" aria-hidden="true" />
            <span>View Student Profile</span>
          </span>
          <ChevronRight className="size-4 text-on-surface-muted" aria-hidden="true" />
        </Link>
      )}
    </Card>
  );

  return (
    <div className="flex flex-col gap-5 pb-4 md:gap-6 lg:pb-0">
      {/* Mobile / tablet header matching fee_detail_light/dark */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <Button
          variant="surface"
          size="icon"
          aria-label="Back to Fees Tracker"
          nativeButton={false}
          render={<Link href="/tutor/fees" prefetch={true} />}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="surface"
          size="icon"
          aria-label="Fee options"
          onClick={() => setMoreSheetOpen(true)}
        >
          <MoreHorizontal aria-hidden="true" />
        </Button>
      </div>

      {/* Desktop header with direct actions */}
      <header className="hidden items-start justify-between gap-4 lg:flex">
        <div className="flex min-w-0 items-center gap-3.5">
          <Button
            variant="surface"
            size="icon"
            aria-label="Back to Fees Tracker"
            nativeButton={false}
            render={<Link href="/tutor/fees" prefetch={true} />}
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <p className="text-label-sm text-on-surface-muted">
              Fees Tracker / Fee Ledger
            </p>
            <h1 className="truncate text-headline-lg font-bold text-on-background">
              {`${studentName} — ${record.title}`}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <Button
            type="button"
            variant="surface"
            onClick={() => setEditFeeOpen(true)}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>{isUnset ? "Set Fee" : "Edit Fee"}</span>
          </Button>

          {canRecordPayment && (
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={openMarkPaidDialog}
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                <span>Mark as Paid</span>
              </Button>
              <Button type="button" onClick={openAddPaymentSheet}>
                <IndianRupee className="size-4" aria-hidden="true" />
                <span>Add Payment</span>
              </Button>
            </>
          )}
        </div>
      </header>

      {/* Main layout: stacked on mobile matching screenshot, 2-col on desktop */}
      <div className="grid grid-cols-12 items-start gap-5 md:gap-6">
        <div className="col-span-12 flex flex-col gap-5 lg:sticky lg:top-7 lg:col-span-5 xl:col-span-4">
          {identityBlock}
          {heroBalanceCard}
          {ledgerBreakdownCard}
        </div>

        {/* Payment History */}
        <section
          aria-labelledby="payment-history-heading"
          className="col-span-12 flex flex-col gap-3 md:gap-4 lg:col-span-7 xl:col-span-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="payment-history-heading"
              className="text-title-md font-bold text-on-background md:text-title-lg"
            >
              Payment History
            </h2>
            <span className="text-label-sm text-on-surface-muted tabular-nums">
              {payments.length === 0
                ? "No entries yet"
                : `${summary.validPaymentCount} valid${
                    summary.voidedPaymentCount > 0
                      ? ` · ${summary.voidedPaymentCount} voided`
                      : ""
                  }`}
            </span>
          </div>

          {payments.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="size-6" />}
              tone="peach"
              title="No payments recorded yet"
              description={
                isUnset
                  ? "Configure the fee amount and due date first, then record offline payments here."
                  : "Record an offline UPI, cash, bank transfer, or cheque payment to start this student's ledger."
              }
              action={
                isUnset
                  ? {
                      label: "Set Fee Amount",
                      onClick: () => setEditFeeOpen(true),
                    }
                  : undefined
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              {payments.map((payment) => {
                const isVoided = Boolean(payment.voidedAt);
                return (
                  <Card
                    key={payment.id}
                    variant={isVoided ? "list-row" : "elevated"}
                    className={cn(
                      "gap-3 rounded-lg p-4 py-4 md:rounded-2xl md:p-5 md:py-5",
                      isVoided && "border-dashed border-outline bg-surface-subtle/45 shadow-none"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "text-title-md font-bold tabular-nums",
                              isVoided
                                ? "text-on-surface-muted line-through"
                                : "text-on-surface"
                            )}
                          >
                            {formatINR(payment.amount)}
                          </span>

                          {payment.mode && (
                            <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-label-sm font-medium text-on-surface-muted">
                              {payment.mode}
                            </span>
                          )}

                          {isVoided && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-status-unpaid-bg px-2.5 py-0.5 text-label-sm font-semibold text-status-unpaid">
                              <Ban className="size-3 shrink-0" aria-hidden="true" />
                              <span>Voided</span>
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-body-md text-on-surface-muted tabular-nums">
                          {payment.mode
                            ? formatDateFull(payment.paidAt)
                            : `${formatDateFull(payment.paidAt)} · Offline entry`}
                        </p>

                        {payment.note && (
                          <p className="mt-0.5 text-body-md text-on-surface-muted">
                            {payment.note}
                          </p>
                        )}
                      </div>

                      {/* Right status icon + Void action on valid entries */}
                      {isVoided ? (
                        <span
                          aria-label="Voided payment"
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-status-unpaid-bg text-status-unpaid"
                        >
                          <Ban className="size-5" aria-hidden="true" />
                        </span>
                      ) : (
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            aria-label="Recorded payment"
                            className="inline-flex size-9 items-center justify-center rounded-full bg-status-paid-bg text-status-paid"
                          >
                            <CheckCircle2
                              className="size-5"
                              aria-hidden="true"
                            />
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="default"
                            aria-label={`Void ${formatINR(payment.amount)} payment`}
                            onClick={() => openVoidSheet(payment)}
                            className="px-3.5 text-label-sm text-on-surface-muted hover:border-status-unpaid/40 hover:bg-status-unpaid-bg hover:text-status-unpaid"
                          >
                            <Ban className="size-4" aria-hidden="true" />
                            <span>Void</span>
                          </Button>
                        </div>
                      )}
                    </div>

                    {isVoided && (
                      <div className="rounded-md border border-status-unpaid/25 bg-status-unpaid-bg/70 px-3.5 py-2.5 text-label-sm text-status-unpaid">
                        <span className="font-semibold">
                          {payment.voidedAt
                            ? `Voided on ${formatDateFull(payment.voidedAt)}`
                            : "Voided"}
                        </span>
                        {payment.voidReason ? `: ${payment.voidReason}` : ""}
                        <span className="mt-0.5 block opacity-85">
                          Kept for audit history and not counted toward paid
                          totals.
                        </span>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          <p
            className={cn(
              "text-label-sm text-on-surface-muted",
              canRecordPayment && "pb-20 md:pb-16 lg:pb-0"
            )}
          >
            Preview mode — changes stay in memory until you refresh. Payments are
            never deleted; voiding requires a reason and keeps the audit record.
          </p>
        </section>
      </div>

      {/* Mobile / tablet sticky action bar above TutorBottomNav matching fee_detail_light/dark */}
      {canRecordPayment && (
        <div
          data-testid="fee-detail-sticky-actions"
          className="sticky bottom-[calc(5.375rem+env(safe-area-inset-bottom))] z-20 -mx-5 bg-gradient-to-t from-background from-70% to-transparent px-5 pt-3 pb-2 md:bottom-0 md:-mx-6 md:px-6 lg:hidden"
        >
          <div className="rounded-full border border-outline/60 bg-surface p-1.5 shadow-card">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="surface"
                size="lg"
                onClick={openMarkPaidDialog}
                className="w-full px-4 shadow-none"
              >
                Mark as Paid
              </Button>
              <Button
                type="button"
                size="lg"
                onClick={openAddPaymentSheet}
                className="w-full px-4"
              >
                Add Payment
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Paid in full calm notice on mobile/tablet */}
      {isPaid && (
        <div className="flex items-center gap-2.5 rounded-full bg-status-paid-bg px-4 py-3 text-label-sm font-semibold text-status-paid lg:hidden">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            {summary.lastPaymentDate
              ? `Paid in full · Last payment on ${formatDateFull(summary.lastPaymentDate)}`
              : "Paid in full"}
          </span>
        </div>
      )}

      {/* Add Payment sheet / dialog */}
      <AddPaymentSheet
        open={addPaymentOpen}
        onOpenChange={(nextOpen) => {
          setAddPaymentOpen(nextOpen);
          if (clearAddPaymentTimerRef.current !== null) {
            window.clearTimeout(clearAddPaymentTimerRef.current);
            clearAddPaymentTimerRef.current = null;
          }
          if (!nextOpen) {
            clearAddPaymentTimerRef.current = window.setTimeout(() => {
              setAddPaymentPending(null);
              clearAddPaymentTimerRef.current = null;
            }, 300);
          }
        }}
        feeId={record.id}
        studentName={studentName}
        feeTitle={record.title}
        pendingAmount={addPaymentPending ?? summary.pendingAmount}
      />

      {/* Mark as Paid confirmation dialog */}
      <ConfirmDialog
        open={markPaidOpen}
        onOpenChange={(nextOpen) => {
          setMarkPaidOpen(nextOpen);
          if (clearMarkPaidTimerRef.current !== null) {
            window.clearTimeout(clearMarkPaidTimerRef.current);
            clearMarkPaidTimerRef.current = null;
          }
          if (!nextOpen) {
            clearMarkPaidTimerRef.current = window.setTimeout(() => {
              setMarkPaidAmount(null);
              clearMarkPaidTimerRef.current = null;
            }, 300);
          }
        }}
        title="Mark fee as paid?"
        description={`This will record an exact offline payment of ${formatINR(markPaidAmount ?? summary.pendingAmount)} for ${studentName} (${record.title}) dated ${formatDateFull(SAMPLE_TODAY)} via Cash, settling the pending balance to ₹0.`}
        confirmLabel={`Record ${formatINR(markPaidAmount ?? summary.pendingAmount)}`}
        cancelLabel="Cancel"
        onConfirm={handleConfirmMarkPaid}
      />

      {/* Edit Fee / Set Fee Amount sheet */}
      <EditFeeSheet
        open={editFeeOpen}
        onOpenChange={setEditFeeOpen}
        record={record}
        studentName={studentName}
        paidTotal={summary.paidTotal}
        hasAnyPayments={payments.length > 0}
      />

      {/* Void Payment sheet requiring a reason */}
      <VoidPaymentSheet
        open={voidSheetOpen}
        onOpenChange={(nextOpen) => {
          setVoidSheetOpen(nextOpen);
          if (clearVoidTargetTimerRef.current !== null) {
            window.clearTimeout(clearVoidTargetTimerRef.current);
            clearVoidTargetTimerRef.current = null;
          }
          if (!nextOpen) {
            clearVoidTargetTimerRef.current = window.setTimeout(() => {
              setVoidTarget(null);
              clearVoidTargetTimerRef.current = null;
            }, 300);
          }
        }}
        payment={voidTarget}
        studentName={studentName}
      />

      {/* Mobile More (...) options sheet */}
      <FormSheet
        open={moreSheetOpen}
        onOpenChange={setMoreSheetOpen}
        title="Fee Options"
        description={`${studentName} · ${record.title}`}
        size="sm"
      >
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="surface"
            size="lg"
            onClick={() => {
              setMoreSheetOpen(false);
              setEditFeeOpen(true);
            }}
            className="w-full justify-start"
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span>{isUnset ? "Set Fee Amount" : "Edit Fee Details"}</span>
          </Button>

          {student && (
            <Button
              variant="surface"
              size="lg"
              nativeButton={false}
              onClick={() => setMoreSheetOpen(false)}
              render={
                <Link href={`/tutor/students/${student.id}`} prefetch={true} />
              }
              className="w-full justify-start"
            >
              <User className="size-4" aria-hidden="true" />
              <span>View Student Profile</span>
            </Button>
          )}
        </div>
      </FormSheet>
    </div>
  );
}
