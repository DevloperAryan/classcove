import Link from "next/link";
import {
  ChevronRight,
  ClipboardList,
  Megaphone,
  Settings,
} from "lucide-react";
import { Card } from "@/components/card";
import { PageHeader } from "@/components/page-header";

const MORE_LINKS = [
  {
    href: "/tutor/tests",
    title: "Tests",
    description: "Create tests, enter marks, and view batch rankings.",
    icon: ClipboardList,
    toneClass: "bg-pastel-mint text-on-pastel-mint",
  },
  {
    href: "/tutor/announcements",
    title: "Announcements",
    description: "Publish notices to one batch or all students.",
    icon: Megaphone,
    toneClass: "bg-pastel-peach text-on-pastel-peach",
  },
  {
    href: "/tutor/settings",
    title: "Settings",
    description: "Coaching identity, appearance theme, and account preferences.",
    icon: Settings,
    toneClass: "bg-pastel-lavender text-on-pastel-lavender",
  },
] as const;

export default function TutorMorePage() {
  return (
    <>
      <PageHeader
        logoHref="/tutor"
        logoAriaLabel="ClassCove Tutor home"
        title="More"
        subtitle="Tests, announcements, and coaching workspace settings."
      />

      <div className="flex flex-col gap-3">
        {MORE_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card variant="list-row" interactive className="px-4 py-4">
                <div className="flex min-h-11 items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full ${item.toneClass}`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-label-lg text-on-surface">
                        {item.title}
                      </p>
                      <p className="truncate text-body-md text-on-surface-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="size-5 shrink-0 text-on-surface-muted"
                    aria-hidden="true"
                  />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
