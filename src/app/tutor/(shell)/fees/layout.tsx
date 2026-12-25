import * as React from "react";
import { FeesDemoProvider } from "@/components/tutor/fees/fees-store";

export default function TutorFeesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FeesDemoProvider>{children}</FeesDemoProvider>;
}
