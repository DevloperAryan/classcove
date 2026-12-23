import { Award } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export default function StudentResultsPage() {
  return (
    <>
      <PageHeader
        logoHref="/s"
        logoAriaLabel="ClassCove Student home"
        title="My Results"
        subtitle="Test scores, percentages, and batch ranks across your subjects."
      />

      <EmptyState
        icon={<Award className="size-6" />}
        tone="mint"
        title="No test results published yet"
        description="Your test scores, performance summary, and batch rankings will appear here once graded."
        action={{
          label: "Back to Home",
          href: "/s",
        }}
      />
    </>
  );
}
