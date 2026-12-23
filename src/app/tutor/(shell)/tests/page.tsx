import { ClipboardList, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function TutorTestsPage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="Tests & Marks"
        subtitle="Create batch tests, enter student scores, and publish class ranks."
      />

      <EmptyState
        icon={<ClipboardList className="size-6" />}
        tone="mint"
        title="No tests created yet"
        description="Schedule a test for any batch to start entering marks and calculating ranks."
        action={{
          label: "Create Test",
          href: "/tutor/tests/new",
          icon: <Plus className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
