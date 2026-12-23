import Link from "next/link";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Logo } from "@/components/logo";
import { PageHeader } from "@/components/page-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-background text-on-background">
      <main className="mx-auto flex w-full max-w-[900px] flex-col gap-6 px-5 pt-6 pb-10 md:px-6 md:pt-10">
        <div className="flex items-center justify-between gap-3">
          <Logo
            variant="full"
            size="md"
            preload
            href="/"
            ariaLabel="ClassCove home"
          />
          <ThemeToggle variant="icon" />
        </div>

        <PageHeader
          eyebrow="ClassCove"
          title="Welcome to ClassCove"
          subtitle="Choose a workspace view to explore the app layouts. Authentication is not enabled yet."
        />

        <EmptyState
          icon={<BookOpen className="size-6" />}
          tone="lavender"
          title="Login & onboarding coming soon"
          description="Jump directly into the Tutor or Student layout while login and database setup are pending."
          action={{
            label: "Tutor Workspace",
            href: "/tutor",
            icon: <Users className="size-4" aria-hidden="true" />,
          }}
          secondaryAction={{
            label: "Student Portal",
            href: "/s",
            icon: <GraduationCap className="size-4" aria-hidden="true" />,
          }}
        />

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/tutor/login" />}
          >
            Tutor Login
          </Button>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/tutor/setup" />}
          >
            Tutor Setup
          </Button>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/s/login" />}
          >
            Student Login
          </Button>
        </div>
      </main>
    </div>
  );
}
