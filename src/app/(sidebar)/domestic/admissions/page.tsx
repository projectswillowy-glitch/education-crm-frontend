import { StudentList } from "@/components/student-list";

export default function DomesticAdmissionsPage() {
  return (
    <StudentList
      title="Admissions"
      description="Domestic students across all admission statuses, including pending admissions."
      studentType="Domestic"
    />
  );
}
