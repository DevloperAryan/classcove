import { Suspense } from "react";
import { StudentsDirectorySkeleton } from "@/components/tutor/students/students-skeletons";
import { StudentsDirectoryView } from "@/components/tutor/students/students-directory-view";

export default function TutorStudentsPage() {
  return (
    <Suspense fallback={<StudentsDirectorySkeleton />}>
      <StudentsDirectoryView />
    </Suspense>
  );
}
