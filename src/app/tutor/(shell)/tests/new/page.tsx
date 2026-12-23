import { ClipboardPlus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function NewTestPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/tests"
        eyebrow="Tests & Marks"
        title="Create Test"
        subtitle="Set test name, subject, batch, maximum marks, and date."
      />

      <EmptyState
        icon={<ClipboardPlus className="size-6" />}
        tone="mustard"
        title="Create test form coming soon"
        description="Test creation inputs and batch selection will appear here."
        action={{
          label: "Back to Tests",
          href: "/tutor/tests",
        }}
      />
    </>
  );
}
