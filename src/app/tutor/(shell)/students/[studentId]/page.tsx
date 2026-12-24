import { Suspense } from "react";
import { StudentProfileView } from "@/components/tutor/students/student-profile-view";
import { StudentProfileSkeleton } from "@/components/tutor/students/students-skeletons";

export default async function TutorStudentDetailPage({
  params,
}: PageProps<"/tutor/students/[studentId]">) {
  const { studentId } = await params;

  return (
    <Suspense fallback={<StudentProfileSkeleton />}>
      <StudentProfileView studentId={studentId} />
    </Suspense>
  );
}
