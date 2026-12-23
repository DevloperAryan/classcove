import { FilePenLine } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorEnterMarksPage() {
  return (
    <>
      <PageHeader
        backHref="/tutor/tests"
        eyebrow="Tests & Marks"
        title="Enter Marks"
        subtitle="Record marks, mark absences, and add optional tutor remarks."
      />

      <EmptyState
        icon={<FilePenLine className="size-6" />}
        tone="mint"
        title="Marks entry coming soon"
        description="Partial mark entry, absence toggles, and live percentage calculation will appear here."
        action={{
          label: "Back to Tests",
          href: "/tutor/tests",
        }}
      />
    </>
  );
}
