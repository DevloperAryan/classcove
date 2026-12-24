import * as React from "react";
import { BatchesDemoProvider } from "@/components/tutor/batches/batches-store";

export default function TutorBatchesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BatchesDemoProvider>{children}</BatchesDemoProvider>;
}
