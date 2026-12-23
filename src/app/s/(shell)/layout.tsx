import { StudentShell } from "@/components/student-shell";

export default function StudentAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentShell>{children}</StudentShell>;
}
