import { Award } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorTestResultPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/tests"
        eyebrow="Tests & Marks"
        title="Test Results"
        subtitle="Class average, top score, and tied rankings within the batch."
      />

      <EmptyState
        icon={<Award className="size-6" />}
        tone="mustard"
        title="Test result sheet coming soon"
        description="Student rankings, percentages, and absent statuses will appear here."
        action={{
          label: "Back to Tests",
          href: "/tutor/tests",
        }}
      />
    </>
  );
}
