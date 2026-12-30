import { CourseDetailPage } from "@/components/course-detail-page";

export default function Page(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ finder?: string }>;
}) {
  return <CourseDetailPage {...props} studentType="International" />;
}
