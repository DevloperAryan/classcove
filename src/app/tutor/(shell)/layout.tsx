import { TutorShell } from "@/components/tutor-shell";

export default function TutorAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TutorShell>{children}</TutorShell>;
}
