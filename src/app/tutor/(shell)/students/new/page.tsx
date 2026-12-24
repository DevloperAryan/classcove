import { Suspense } from "react";
import { AddStudentView } from "@/components/tutor/students/add-student-view";
import { StudentFormSkeleton } from "@/components/tutor/students/students-skeletons";

export default function NewStudentPage() {
  return (
    <Suspense fallback={<StudentFormSkeleton />}>
      <AddStudentView />
    </Suspense>
  );
}
