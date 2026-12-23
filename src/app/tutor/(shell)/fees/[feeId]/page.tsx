import { ReceiptText } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorFeeDetailPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/fees"
        eyebrow="Fees Tracker"
        title="Fee Ledger"
        subtitle="Installment totals, recorded payments, and voided entry audit history."
      />

      <EmptyState
        icon={<ReceiptText className="size-6" />}
        tone="lavender"
        title="Fee detail ledger coming soon"
        description="Payment entries, mark-as-paid actions, and voided payment history will appear here."
        action={{
          label: "Back to Fees Tracker",
          href: "/tutor/fees",
        }}
      />
    </>
  );
}
