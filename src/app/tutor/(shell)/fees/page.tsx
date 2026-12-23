import { Wallet } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorFeesPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Fees Tracker"
        subtitle="Offline payment ledger, due dates, and pending student balances."
      />

      <EmptyState
        icon={<Wallet className="size-6" />}
        tone="mustard"
        title="No fee records yet"
        description="Add students and configure fee amounts to track collected and pending payments."
        action={{
          label: "Go to Students",
          href: "/tutor/students",
        }}
      />
    </>
  );
}
