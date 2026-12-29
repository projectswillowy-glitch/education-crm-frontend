import { InternationalCoursePage } from "@/components/international-course/form-page";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InternationalCoursePage id={id} />;
}
