import { StreamedStudentList } from "@/components/streamed-student-list";

export default function InternationalApplicationsPage() {
  return (
    <StreamedStudentList
      title="Applications"
      description="Students admitted to international courses."
      studentType="International"
    />
  );
}
