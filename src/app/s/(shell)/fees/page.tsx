import { Wallet } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function StudentFeesPage() {
  return (
    <>
      <PageHeader
        logoHref="/s"
        logoAriaLabel="ClassCove Student home"
        title="My Fees"
        subtitle="Fee balance, due dates, and recorded payment history."
      />

      <EmptyState
        icon={<Wallet className="size-6" />}
        tone="lavender"
        title="No fee details available yet"
        description="Your pending balance, status pill, and offline payment receipts will appear here."
        action={{
          label: "Back to Home",
          href: "/s",
        }}
      />
    </>
  );
}
