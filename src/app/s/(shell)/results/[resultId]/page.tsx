import { Award } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function StudentResultDetailPage() {
  return (
    <>
      <PageHeader
        backHref="/s/results"
        eyebrow="My Results"
        title="Result Details"
        subtitle="Marks breakdown, percentage, batch rank, and tutor remarks."
      />

      <EmptyState
        icon={<Award className="size-6" />}
        tone="mint"
        title="Result breakdown coming soon"
        description="Detailed score, batch rank, and tutor remarks for this test will appear here."
        action={{
          label: "Back to My Results",
          href: "/s/results",
        }}
      />
    </>
  );
}
