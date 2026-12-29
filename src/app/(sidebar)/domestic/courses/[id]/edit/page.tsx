import { DomesticCoursePage } from "@/components/domestic-course/form-page";

export default async function EditDomesticCourse({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DomesticCoursePage id={id} />;
}
