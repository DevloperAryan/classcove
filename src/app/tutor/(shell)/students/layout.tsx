import * as React from "react";
import { StudentsDemoProvider } from "@/components/tutor/students/students-store";

export default function TutorStudentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentsDemoProvider>{children}</StudentsDemoProvider>;
}
