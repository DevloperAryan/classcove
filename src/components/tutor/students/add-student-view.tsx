"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { StudentCredentialsCard } from "@/components/tutor/students/student-credentials-card";
import { StudentForm } from "@/components/tutor/students/student-form";
import { StudentFormSkeleton } from "@/components/tutor/students/students-skeletons";
import {
  useStudentsDemo,
  type AddStudentResult,
  type StudentWriteInput,
} from "@/components/tutor/students/students-store";
import { Button } from "@/components/ui/button";
import type { StudentRecord } from "@/lib/sample-data";

/**
 * Add Student page (`/tutor/students/new`).
 * Matches the mobile design below 768px and adds a self-designed live preview rail on desktop.
 * Displays sample login credentials (phone + password) once right after saving.
 */
export function AddStudentView() {
  const searchParams = useSearchParams();
  const stateParam = searchParams.get("state");

  const {
    identity,
    batches,
    nextStudentCode,
    findStudentByPhone,
    addStudent,
  } = useStudentsDemo();

  const [savedOutcome, setSavedOutcome] = React.useState<{
    result: AddStudentResult;
    hadDuplicatePhone: boolean;
  } | null>(null);
  const [formResetKey, setFormResetKey] = React.useState(0);

  if (stateParam === "loading") {
    return <StudentFormSkeleton />;
  }

  const handleSubmit = (
    input: StudentWriteInput,
    duplicateMatch: StudentRecord | null
  ) => {
    const result = addStudent(input);
    setSavedOutcome({
      result,
      hadDuplicatePhone: Boolean(duplicateMatch),
    });

    if (duplicateMatch) {
      toast.warning(
        `Added ${result.student.name} (${result.student.studentCode}) with a shared phone number`
      );
    } else {
      toast.success(
        `Added ${result.student.name} (${result.student.studentCode})`
      );
    }
  };

  const handleAddAnother = () => {
    setSavedOutcome(null);
    setFormResetKey((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col gap-5 pb-4 md:gap-6">
      <PageHeader
        backHref="/tutor/students"
        backLabel="Back to Students"
        title={savedOutcome ? "Login Details" : "Add Student"}
        subtitle={
          savedOutcome
            ? "Copy these sample credentials once before leaving this page."
            : "Create a student profile and assign one or more batches."
        }
        actions={
          <Button
            variant="surface"
            size="icon"
            aria-label="Close"
            nativeButton={false}
            render={<Link href="/tutor/students" prefetch={true} />}
          >
            <X aria-hidden="true" />
          </Button>
        }
      />

      {savedOutcome ? (
        <StudentCredentialsCard
          result={savedOutcome.result}
          coachingName={identity.coachingName}
          hadDuplicatePhone={savedOutcome.hadDuplicatePhone}
          onAddAnother={handleAddAnother}
        />
      ) : (
        <StudentForm
          key={formResetKey}
          mode="create"
          batches={batches}
          previewStudentCode={nextStudentCode}
          findStudentByPhone={findStudentByPhone}
          showLivePreview
          onSubmitValid={handleSubmit}
        />
      )}
    </div>
  );
}
