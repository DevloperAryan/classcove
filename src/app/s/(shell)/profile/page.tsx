import Link from "next/link";
import { Settings, User } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export default function StudentProfilePage() {
  return (
    <>
      <PageHeader
        logoHref="/s"
        logoAriaLabel="ClassCove Student home"
        title="My Profile"
        subtitle="Student identity, enrolled batches, and coaching office details."
        actions={
          <Button
            variant="surface"
            size="icon"
            aria-label="Settings"
            nativeButton={false}
            render={<Link href="/s/settings" />}
          >
            <Settings aria-hidden="true" />
          </Button>
        }
      />

      <EmptyState
        icon={<User className="size-6" />}
        tone="mint"
        title="Profile & enrolled batches coming soon"
        description="Your student ID, phone number, tutor coaching identity, and batch schedule will appear here."
        action={{
          label: "Open Settings",
          href: "/s/settings",
          icon: <Settings className="size-4" aria-hidden="true" />,
        }}
      />
    </>
  );
}
