import { StudentList } from "@/components/student-list";

export default function InternationalApplicationsPage() {
  return (
    <StudentList
      title="Applications"
      description="Students admitted to international courses."
      studentType="International"
    />
  );
}
