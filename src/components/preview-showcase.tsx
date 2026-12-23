"use client";

import * as React from "react";
import {
  ArrowUpDown,
  BookOpen,
  Check,
  HelpCircle,
  Plus,
  Send,
  Trash2,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/card";
import { Chip } from "@/components/chip";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { ErrorMessage } from "@/components/error-message";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/form-field";
import {
  LoadingSkeleton,
  type LoadingSkeletonVariant,
} from "@/components/loading-skeleton";
import { BottomNav, SidebarNav, TopNav } from "@/components/navigation";
import { ProgressBar } from "@/components/progress-bar";
import { SearchBar } from "@/components/search-bar";
import { StatusPill, type FeeStatus } from "@/components/status-pill";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const SKELETON_MODES: readonly { id: LoadingSkeletonVariant; label: string }[] = [
  { id: "student-list", label: "Student List" },
  { id: "batch-list", label: "Batch List" },
  { id: "stat-row", label: "Stat Row" },
  { id: "table", label: "Table" },
  { id: "card", label: "Card" },
];

const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "bank", label: "Bank Transfer" },
  { value: "cheque", label: "Cheque", disabled: true },
] as const;

const FEE_STATUSES: readonly FeeStatus[] = [
  "paid",
  "partial",
  "unpaid",
  "unset",
];

/**
 * Interactive Part 1 component showcase rendered on /preview.
 */
export function PreviewShowcase() {
  const [directoryFilter, setDirectoryFilter] = React.useState("all");
  const [subjectFilter, setSubjectFilter] = React.useState("math");
  const [searchValue, setSearchValue] = React.useState("Priya");
  const [filterActive, setFilterActive] = React.useState(false);

  const [studentName, setStudentName] = React.useState("Priya Singh");
  const [paymentMode, setPaymentMode] = React.useState<string | null>("upi");
  const [remarks, setRemarks] = React.useState("");
  const [isAbsent, setIsAbsent] = React.useState(false);

  const [tutorTab, setTutorTab] = React.useState("home");
  const [studentTab, setStudentTab] = React.useState("home");
  const [skeletonVariant, setSkeletonVariant] =
    React.useState<LoadingSkeletonVariant>("student-list");
  const [lastAction, setLastAction] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Buttons */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">Buttons (44px touch targets)</h2>
          <span className="text-label-sm text-on-surface-muted">
            Primary pill, secondary, surface, icon circle, with icon &amp; disabled
          </span>
        </div>

        <Card variant="elevated" className="gap-5 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary Pill</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="surface">Surface Pill</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">See all link</Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="surface">
              <UserPlus className="size-4" aria-hidden="true" />
              <span>Add Student</span>
            </Button>
            <Button variant="surface">
              <Plus className="size-4" aria-hidden="true" />
              <span>Create Batch</span>
            </Button>
            <Button variant="surface">
              <HelpCircle className="size-4" aria-hidden="true" />
              <span>Create Test</span>
            </Button>
            <Button>
              <Send className="size-4" aria-hidden="true" />
              <span>Publish Announcement</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="icon" aria-label="Create batch">
              <Plus aria-hidden="true" />
            </Button>
            <Button
              variant="surface"
              size="icon"
              aria-label="Sort fees"
            >
              <ArrowUpDown aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Add student"
            >
              <UserPlus aria-hidden="true" />
            </Button>
            <Button size="sm">Small Pill</Button>
            <Button size="lg">Large CTA</Button>
            <Button disabled>Disabled Primary</Button>
            <Button variant="surface" disabled>
              Disabled Surface
            </Button>
          </div>
        </Card>
      </section>

      {/* 2. Cards & Progress Bars */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">Cards &amp; Progress Bars</h2>
          <span className="text-label-sm text-on-surface-muted">
            Elevated, pastel (4 hues), list-row, mint vs mustard progress
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card variant="elevated" className="gap-2 p-5">
            <CardHeader className="p-0">
              <span className="text-label-sm text-on-surface-muted">
                All Batches · Today
              </span>
              <CardTitle className="text-label-lg">
                Sunday Doubt Clearing Session
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <CardDescription>
                Extra revision from 10:00 AM to 12:00 PM for board exam prep.
              </CardDescription>
            </CardContent>
          </Card>

          <Card variant="list-row" interactive className="px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar size="lg">
                  <AvatarFallback>PS</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-label-lg">Priya Singh</p>
                  <p className="truncate text-label-sm text-on-surface-muted tabular-nums">
                    ₹3,000 pending · MATH10-A
                  </p>
                </div>
              </div>
              <StatusPill status="partial" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card variant="pastel" tone="mint" className="gap-3 p-5">
            <div className="flex size-9 items-center justify-center rounded-full bg-surface/80 text-on-surface">
              <BookOpen className="size-4" aria-hidden="true" />
            </div>
            <h3 className="text-label-lg">Quadratic Eq.</h3>
            <ProgressBar
              value={78}
              tone="mint"
              trackTone="frosted"
              label="Graded"
            />
          </Card>

          <Card variant="pastel" tone="mustard" className="gap-3 p-5">
            <div className="flex size-9 items-center justify-center rounded-full bg-surface/80 text-on-surface">
              <Zap className="size-4" aria-hidden="true" />
            </div>
            <h3 className="text-label-lg">Electrostatics</h3>
            <ProgressBar
              value={52}
              tone="mustard"
              trackTone="frosted"
              label="Graded"
            />
          </Card>

          <Card variant="pastel" tone="lavender" className="justify-between gap-3 p-5">
            <div>
              <span className="text-label-sm opacity-80">PHY12-B</span>
              <h3 className="mt-0.5 text-title-lg">Class 12 Physics</h3>
            </div>
            <AvatarGroup>
              <Avatar>
                <AvatarFallback>RS</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>AV</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>+16</AvatarGroupCount>
            </AvatarGroup>
          </Card>

          <Card variant="pastel" tone="peach" disabled className="justify-between gap-3 p-5">
            <div>
              <span className="text-label-sm opacity-80">CHEM12-A</span>
              <h3 className="mt-0.5 text-title-lg">Archived Batch</h3>
            </div>
            <p className="text-body-md opacity-80">Disabled card state</p>
          </Card>
        </div>
      </section>

      {/* 3. Chips & Status Pills */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">Chips &amp; Fee Status Pills</h2>
          <span className="text-label-sm text-on-surface-muted">
            Interactive filter chips, count badges, batch tags &amp; semantic status pills
          </span>
        </div>

        <Card variant="elevated" className="gap-5 p-5">
          <div className="flex flex-col gap-2">
            <span className="text-label-sm text-on-surface-muted">
              Directory &amp; Fee Filters (inline counts + semantic tint)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Chip
                active={directoryFilter === "all"}
                count={84}
                onClick={() => setDirectoryFilter("all")}
              >
                All
              </Chip>
              <Chip
                active={directoryFilter === "math"}
                onClick={() => setDirectoryFilter("math")}
              >
                MATH10-A
              </Chip>
              <Chip
                active={directoryFilter === "phy"}
                onClick={() => setDirectoryFilter("phy")}
              >
                PHY12-B
              </Chip>
              <Chip
                tone="unpaid"
                active={directoryFilter === "unpaid"}
                onClick={() => setDirectoryFilter("unpaid")}
              >
                Unpaid
              </Chip>
              <Chip
                tone="partial"
                active={directoryFilter === "partial"}
                onClick={() => setDirectoryFilter("partial")}
              >
                Partial
              </Chip>
              <Chip
                tone="paid"
                active={directoryFilter === "paid"}
                onClick={() => setDirectoryFilter("paid")}
              >
                Paid
              </Chip>
              <Chip disabled>Disabled</Chip>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-label-sm text-on-surface-muted">
              Pastel Filter Chips with Count Pills (My Batches style)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Chip
                tone="lavender"
                count={3}
                active={subjectFilter === "math"}
                onClick={() => setSubjectFilter("math")}
              >
                Mathematics
              </Chip>
              <Chip
                tone="mustard"
                count={2}
                active={subjectFilter === "phy"}
                onClick={() => setSubjectFilter("phy")}
              >
                Physics
              </Chip>
              <Chip
                tone="mint"
                count={1}
                active={subjectFilter === "sci"}
                onClick={() => setSubjectFilter("sci")}
              >
                Science
              </Chip>
              <Chip
                tone="peach"
                count={4}
                active={subjectFilter === "all"}
                onClick={() => setSubjectFilter("all")}
              >
                All Subjects
              </Chip>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-label-sm text-on-surface-muted">
                Batch Tag Chips
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Chip variant="batch" tone="lavender">
                  MATH10-A
                </Chip>
                <Chip variant="batch" tone="mint">
                  SCI10-C
                </Chip>
                <Chip variant="batch" tone="mustard">
                  PHY12-B
                </Chip>
                <Chip variant="batch" tone="peach">
                  CHEM12-A
                </Chip>
                <Chip variant="batch" tone="subtle">
                  BIO11-A
                </Chip>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-label-sm text-on-surface-muted">
                Fee Status Pills (strictly fee states)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {FEE_STATUSES.map((status) => (
                  <StatusPill key={status} status={status} />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. Search Bar & Form Field Wrappers */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">Search Bar &amp; Form Field Wrappers</h2>
          <span className="text-label-sm text-on-surface-muted">
            16px mobile inputs, label, hint, validation error, select &amp; checkbox
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card variant="elevated" className="gap-4 p-5">
            <p className="text-label-lg">SearchBar Variants</p>
            <SearchBar
              value={searchValue}
              onValueChange={setSearchValue}
              onFilterClick={() => setFilterActive((prev) => !prev)}
              filterActive={filterActive}
              ariaLabel="Search students"
              placeholder="Name, ID (CC-104) or phone..."
            />
            <SearchBar
              value=""
              onValueChange={() => {}}
              disabled
              ariaLabel="Disabled search"
              placeholder="Disabled search bar..."
            />
            <p className="text-label-sm text-on-surface-muted">
              Filter button toggles active dot indicator ({filterActive ? "Filter active" : "Filter off"}).
            </p>
          </Card>

          <Card variant="elevated" className="gap-4 p-5">
            <FormInput
              label="Student Full Name"
              required
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              placeholder="e.g. Priya Singh"
              hint="Shown on test results and fee receipts."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Payment Amount (₹)"
                required
                defaultValue="6000"
                error="Amount cannot exceed pending ₹5,000."
              />

              <FormSelect
                label="Payment Mode"
                required
                options={PAYMENT_MODES}
                value={paymentMode}
                onValueChange={setPaymentMode}
                placeholder="Choose mode"
                hint="Offline ledger mode."
              />
            </div>

            <FormTextarea
              label="Tutor Remarks"
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              placeholder="Optional note on marks or fee installment..."
              hint="Visible to student only when published."
            />

            <FormCheckbox
              label="Mark student as absent"
              description="Excludes marks entry and marks ABSENT on result sheet."
              checked={isAbsent}
              onCheckedChange={setIsAbsent}
            />
          </Card>
        </div>
      </section>

      {/* 5. Navigation */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">Navigation (Mobile, Tablet &amp; Desktop)</h2>
          <span className="text-label-sm text-on-surface-muted">
            Interactive previews for BottomNav, SidebarNav &amp; TopNav
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card variant="elevated" className="gap-3 p-5">
            <p className="text-label-lg">Tutor Bottom Nav (&lt; 768px)</p>
            <div className="rounded-xl bg-background p-4">
              <BottomNav
                role="tutor"
                mode="embedded"
                activeId={tutorTab}
                onSelect={setTutorTab}
              />
            </div>
          </Card>

          <Card variant="elevated" className="gap-3 p-5">
            <p className="text-label-lg">Student Bottom Nav (&lt; 768px)</p>
            <div className="rounded-xl bg-background p-4">
              <BottomNav
                role="student"
                mode="embedded"
                activeId={studentTab}
                onSelect={setStudentTab}
              />
            </div>
          </Card>
        </div>

        <Card variant="elevated" className="gap-3 p-5">
          <p className="text-label-lg">Student Top Nav (768px+)</p>
          <div className="overflow-hidden rounded-lg border border-outline/70">
            <TopNav
              mode="embedded"
              activeId={studentTab}
              onSelect={setStudentTab}
              actions={<ThemeToggle variant="icon" />}
            />
          </div>
        </Card>

        <Card variant="elevated" className="gap-3 p-5">
          <p className="text-label-lg">
            Tutor Sidebar Nav (768–1023px Icon Rail &amp; 1024px+ Full 240px)
          </p>
          <div className="flex flex-wrap gap-4 overflow-x-auto rounded-lg bg-background p-4">
            <SidebarNav
              layout="collapsed"
              activeId={tutorTab}
              onSelect={setTutorTab}
              footer={<ThemeToggle variant="icon" />}
              className="min-h-[380px] rounded-lg border border-outline/60 shadow-card"
            />
            <SidebarNav
              layout="expanded"
              activeId={tutorTab}
              onSelect={setTutorTab}
              workspaceName="Bright Academy"
              footer={<ThemeToggle variant="segmented" className="w-full" />}
              className="min-h-[380px] rounded-lg border border-outline/60 shadow-card"
            />
          </div>
        </Card>
      </section>

      {/* 6. Feedback */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-title-lg">
            Feedback (Empty, Loading, Error &amp; Confirm Dialog)
          </h2>
          {lastAction && (
            <span className="inline-flex items-center gap-1 text-label-sm text-status-paid">
              <Check className="size-4" aria-hidden="true" />
              {lastAction}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <EmptyState
            icon={<Users className="size-6" />}
            tone="lavender"
            title="No students in this batch yet"
            description="Add an existing student or create a new student profile to get started."
            action={{
              label: "Add Student",
              icon: <UserPlus className="size-4" aria-hidden="true" />,
              onClick: () => setLastAction("Clicked Add Student CTA"),
            }}
            secondaryAction={{
              label: "Clear filters",
              onClick: () => setLastAction("Cleared filters"),
            }}
          />

          <div className="flex flex-col gap-4">
            <ErrorMessage
              title="Could not sync fee ledger"
              message="Please check your connection and try loading the records again."
              onRetry={() => setLastAction("Retried loading fee ledger")}
            />
            <ErrorMessage
              variant="inline"
              title="Validation issue"
              message="Due date must be today or later."
              onRetry={() => setLastAction("Retried inline action")}
            />
          </div>
        </div>

        <Card variant="elevated" className="gap-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-label-lg">LoadingSkeleton Variants</p>
            <div className="flex flex-wrap gap-2">
              {SKELETON_MODES.map((mode) => (
                <Chip
                  key={mode.id}
                  active={skeletonVariant === mode.id}
                  onClick={() => setSkeletonVariant(mode.id)}
                >
                  {mode.label}
                </Chip>
              ))}
            </div>
          </div>

          <LoadingSkeleton
            variant={skeletonVariant}
            count={skeletonVariant === "stat-row" ? 3 : 2}
          />
        </Card>

        <Card variant="elevated" className="flex-row flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-label-lg">ConfirmDialog</p>
            <p className="text-body-md text-on-surface-muted">
              Standard and destructive confirmation modals (keyboard + Escape safe).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <ConfirmDialog
              trigger={<Button variant="outline">Confirm Publish</Button>}
              title="Publish test results?"
              description="Students in MATH10-A will immediately see their marks and batch rank."
              confirmLabel="Publish Results"
              onConfirm={() => setLastAction("Published test results")}
            />
            <ConfirmDialog
              variant="destructive"
              trigger={
                <Button variant="destructive">
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span>Void Payment</span>
                </Button>
              }
              title="Void ₹2,000 payment entry?"
              description="Voided entries remain in the audit ledger with your reason and are excluded from paid totals."
              confirmLabel="Void Payment"
              onConfirm={() => setLastAction("Voided ₹2,000 entry")}
            />
          </div>
        </Card>
      </section>
    </div>
  );
}
