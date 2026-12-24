import * as React from "react";
import { TestsDemoProvider } from "@/components/tutor/tests/tests-store";

export default function TutorTestsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TestsDemoProvider>{children}</TestsDemoProvider>;
}
