import { Award, Home, Wallet } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function StudentHomePage() {
  return (
    <>
      <PageHeader
        logoHref="/s"
        logoAriaLabel="ClassCove Student home"
        eyebrow="Student Portal"
        title="Home"
        subtitle="Your coaching identity, enrolled batches, pending fees, and recent results."
      />

      <EmptyState
        icon={<Home className="size-6" />}
        tone="lavender"
        title="Your student home is ready"
        description="Once signed in, your academy card, enrolled batches, fee status, and latest announcements will show here."
        action={{
          label: "View Results",
          href: "/s/results",
          icon: <Award className="size-4" aria-hidden="true" />,
        }}
        secondaryAction={{
          label: "View Fees",
          href: "/s/fees",
          icon: <Wallet className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
