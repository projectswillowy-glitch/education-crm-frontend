import { StreamedStudentList } from "@/components/streamed-student-list";

export default function DomesticAdmissionsPage() {
  return (
    <StreamedStudentList
      title="Admissions"
      description="Domestic students across all admission statuses, including pending admissions."
      studentType="Domestic"
    />
  );
}
