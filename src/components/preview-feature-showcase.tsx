"use client";

import * as React from "react";
import {
  Check,
  GraduationCap,
  Layers,
  Plus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { BatchCard } from "@/components/batch-card";
import { Card } from "@/components/card";
import { Chip } from "@/components/chip";
import { EmptyState } from "@/components/empty-state";
import { FormInput } from "@/components/form-field";
import { FormSheet } from "@/components/form-sheet";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/responsive-table";
import { StatCard } from "@/components/stat-card";
import { StudentRow } from "@/components/student-row";
import { Button } from "@/components/ui/button";

interface TestActivityRow {
  id: string;
  name: string;
  batch: string;
  date: string;
  topScorer: string;
  classAvg: string;
}

const SAMPLE_TESTS: readonly TestActivityRow[] = [
  {
    id: "t1",
    name: "Quadratic Equations Unit Test",
    batch: "Class 10 Mathematics",
    date: "16 Dec 2026",
    topScorer: "Priya Singh (96%)",
    classAvg: "86%",
  },
  {
    id: "t2",
    name: "Wave Optics Weekly Quiz",
    batch: "Class 12 Physics",
    date: "14 Dec 2026",
    topScorer: "Rahul Sharma (91%)",
    classAvg: "81%",
  },
  {
    id: "t3",
    name: "Chemical Reactions Check",
    batch: "Class 10 Science",
    date: "10 Dec 2026",
    topScorer: "Aman Verma (88%)",
    classAvg: "79%",
  },
];

const TEST_COLUMNS: readonly ResponsiveTableColumn<TestActivityRow>[] = [
  {
    id: "name",
    header: "Test Name",
    mobilePrimary: true,
    cell: (row) => <span className="font-semibold">{row.name}</span>,
  },
  {
    id: "batch",
    header: "Batch",
    cell: (row) => (
      <span className="text-on-surface-muted">{row.batch}</span>
    ),
  },
  {
    id: "date",
    header: "Date",
    cell: (row) => (
      <span className="text-on-surface-muted tabular-nums">{row.date}</span>
    ),
  },
  {
    id: "topScorer",
    header: "Top Scorer",
    cell: (row) => row.topScorer,
  },
  {
    id: "classAvg",
    header: "Class Avg",
    align: "right",
    cell: (row) => (
      <span className="font-semibold text-status-paid tabular-nums">
        {row.classAvg}
      </span>
    ),
  },
];

type TableDemoState = "data" | "loading" | "empty" | "error";

const TABLE_STATES: readonly { id: TableDemoState; label: string }[] = [
  { id: "data", label: "Data" },
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "error", label: "Error" },
];

const PAYMENT_MODES = ["UPI", "Cash", "Offline"] as const;

/**
 * Interactive Part 2 feature component showcase rendered on /preview.
 */
export function PreviewFeatureShowcase() {
  const [tableState, setTableState] = React.useState<TableDemoState>("data");
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [amount, setAmount] = React.useState("3000");
  const [mode, setMode] = React.useState<(typeof PAYMENT_MODES)[number]>("UPI");
  const [date, setDate] = React.useState("20 Dec 2026");
  const [note, setNote] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSavePayment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(`Preview saved: ₹${amount || "0"} via ${mode} (${date})`);
    setSheetOpen(false);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* 1. StatCard */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-title-lg">StatCard</h3>
          <span className="text-label-sm text-on-surface-muted">
            Compact 3-up phone row &amp; desktop hero KPI cards
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard
            size="compact"
            tone="surface"
            label="Total Due"
            value="₹1.45L"
          />
          <StatCard
            size="compact"
            tone="mint"
            label="Collected"
            value="₹1.12L"
          />
          <StatCard
            size="compact"
            tone="peach"
            label="Pending"
            value="₹32.5k"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            tone="lavender"
            label="Total Batches"
            value={6}
            subtitle="4 Classes today"
            icon={<GraduationCap className="size-5" />}
            href="/tutor/batches"
          />
          <StatCard
            tone="mint"
            label="Total Students"
            value={142}
            subtitle="+8 joined in Dec"
            icon={<Users className="size-5" />}
            href="/tutor/students"
          />
          <StatCard
            tone="peach"
            label="Pending Fees"
            value="₹48,500"
            subtitle="11 students due"
            icon={<Wallet className="size-5" />}
            href="/tutor/fees"
          />
          <StatCard
            tone="mustard"
            label="Archived"
            value={2}
            subtitle="Disabled card"
            icon={<Layers className="size-5" />}
            disabled
          />
        </div>
      </section>

      {/* 2. BatchCard */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-title-lg">BatchCard</h3>
          <span className="text-label-sm text-on-surface-muted">
            Pastel hero cards with code, count pill, avatar stack &amp; action
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <BatchCard
            code="MATH10-A"
            name="Class 10 Mathematics"
            schedule="Mon, Wed, Fri · 5:00–6:30 PM"
            studentCount={26}
            tone="peach"
            avatars={[
              { name: "Priya Singh", initials: "PS" },
              { name: "Rahul Sharma", initials: "RS" },
              { name: "Aman Verma", initials: "AV" },
            ]}
            href="/tutor/batches/demo"
            actionLabel="Open Class 10 Mathematics"
          />
          <BatchCard
            code="PHY12-B"
            name="Class 12 Physics"
            schedule="Tue, Thu, Sat · 4:00–5:30 PM"
            studentCount={18}
            tone="lavender"
            avatars={[
              { name: "Rahul Sharma", initials: "RS" },
              { name: "Neha Patel", initials: "NP" },
            ]}
            footerNote="Avg score: 86%"
            href="/tutor/batches/demo"
            actionLabel="Open Class 12 Physics"
          />
          <BatchCard
            code="SCI10-C"
            name="Class 10 Science"
            schedule="Mon, Wed, Fri · 6:45–8:00 PM"
            studentCount={15}
            tone="mint"
            footerNote="Next test: 23 Dec"
          />
          <BatchCard
            code="CHEM12-A"
            name="Class 12 Chemistry"
            schedule="Tue, Fri · 5:30–7:00 PM"
            studentCount={19}
            tone="mustard"
            footerNote="Archived batch"
            href="/tutor/batches/demo"
            disabled
          />
        </div>
      </section>

      {/* 3. StudentRow */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-title-lg">StudentRow</h3>
          <span className="text-label-sm text-on-surface-muted">
            Directory chips, fee progress bar &amp; trailing roster action
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <StudentRow
            name="Priya Singh"
            initials="PS"
            meta="CC-104 · 98201 11223"
            batches={[
              { label: "MATH10-A", tone: "lavender" },
              { label: "SCI10-C", tone: "mint" },
            ]}
            feeStatus="partial"
            href="/tutor/students/demo"
          />
          <StudentRow
            name="Rahul Sharma"
            initials="RS"
            meta="CC-108 · 98201 44556"
            batches={[{ label: "MATH10-A", tone: "lavender" }]}
            feeStatus="paid"
            trailing={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove Rahul Sharma from batch"
                onClick={() => setFeedback("Clicked remove Rahul Sharma")}
              >
                <X aria-hidden="true" />
              </Button>
            }
            href="/tutor/students/demo"
          />
          <StudentRow
            name="Priya Singh"
            initials="PS"
            meta="₹2,000 / ₹5,000 · Due 25 Dec"
            feeStatus="partial"
            progress={{ value: 2000, max: 5000, tone: "mint" }}
            href="/tutor/fees/demo"
          />
          <StudentRow
            name="Aman Verma"
            initials="AV"
            meta="₹0 / ₹5,000 · Due 20 Dec"
            feeStatus="unpaid"
            progress={{ value: 0, max: 5000, tone: "mint" }}
            href="/tutor/fees/demo"
          />
          <StudentRow
            name="Neha Patel"
            initials="NP"
            meta="CC-115 · Fee not configured"
            feeStatus="unset"
            disabled
          />
        </div>
      </section>

      {/* 4. ResponsiveTable */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-title-lg">ResponsiveTable</h3>
            <p className="text-label-sm text-on-surface-muted">
              Stacked cards under 768px, elevated table from 768px+
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TABLE_STATES.map((item) => (
              <Chip
                key={item.id}
                active={tableState === item.id}
                onClick={() => setTableState(item.id)}
              >
                {item.label}
              </Chip>
            ))}
          </div>
        </div>

        <ResponsiveTable
          caption="Recent tests and result activity"
          columns={TEST_COLUMNS}
          data={tableState === "empty" ? [] : SAMPLE_TESTS}
          getRowKey={(row) => row.id}
          loading={tableState === "loading"}
          error={
            tableState === "error"
              ? "Could not load recent test activity. Please retry."
              : null
          }
          onRetry={() => setTableState("data")}
          emptyState={
            <EmptyState
              tone="mint"
              title="No recent tests"
              description="Create a test for any batch to see class averages and top scorers here."
              action={{
                label: "Create Test",
                icon: <Plus className="size-4" aria-hidden="true" />,
                onClick: () => setTableState("data"),
              }}
            />
          }
        />
      </section>

      {/* 5. FormSheet */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-title-lg">FormSheet</h3>
            <p className="text-label-sm text-on-surface-muted">
              Bottom sheet on phones (&lt;768px), centered dialog on tablet/desktop
            </p>
          </div>
          {feedback && (
            <span className="inline-flex items-center gap-1 text-label-sm text-status-paid">
              <Check className="size-4" aria-hidden="true" />
              {feedback}
            </span>
          )}
        </div>

        <Card
          variant="elevated"
          className="flex-row flex-wrap items-center justify-between gap-3 p-5"
        >
          <div className="min-w-0">
            <p className="text-label-lg">Record Payment Sheet (Preview)</p>
            <p className="text-body-md text-on-surface-muted">
              Priya Singh · ₹3,000 Pending
            </p>
          </div>

          <FormSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            title="Record Payment"
            description="Priya Singh · ₹3,000 pending"
            trigger={
              <Button>
                <Wallet className="size-4" aria-hidden="true" />
                <span>Open FormSheet</span>
              </Button>
            }
            footer={
              <Button type="submit" form="preview-payment-form" className="w-full" size="lg">
                {`Save ₹${amount || "0"} Payment`}
              </Button>
            }
          >
            <form
              id="preview-payment-form"
              onSubmit={handleSavePayment}
              className="flex flex-col gap-4 py-1"
            >
              <FormInput
                label="Amount (₹)"
                inputMode="numeric"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-label-lg text-on-surface">
                  Payment Mode
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_MODES.map((option) => (
                    <Chip
                      key={option}
                      active={mode === option}
                      onClick={() => setMode(option)}
                    >
                      {option}
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
                <FormInput
                  label="Note (optional)"
                  placeholder="First installment"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
            </form>
          </FormSheet>
        </Card>
      </section>
    </div>
  );
}
