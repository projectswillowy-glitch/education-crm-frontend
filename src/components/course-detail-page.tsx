import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { backendFetch } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import type { StudentType } from "@/types/data-management";
import type { CourseRow } from "@/components/course-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { SidebarCountsSync } from "@/components/sidebar-counts-sync";

export async function CourseDetailPage({ studentType, params, searchParams }: {
  studentType: StudentType;
  params: Promise<{ id: string }>;
  searchParams: Promise<{ finder?: string }>;
}) {
  const [{ id }, query, session] = await Promise.all([params, searchParams, auth.api.getSession()]);
  const finder = query.finder === "1";
  // Use the same permission checks and visible records as the originating list.
  const result = await backendFetch<{ courses: CourseRow[]; sidebarCounts: { enquiries: number } }>(
    "/api/v1/workflows/admission-actions/getCourseBrowserPage",
    { method: "POST", body: JSON.stringify({ studentType, finder }) },
  );
  const course = result.courses?.find(item => item.id === id && item.studentType === studentType);
  if (!course) notFound();
  const section = studentType.toLowerCase();
  const international = !finder && studentType === "International";
  const currency = international ? course.currency : undefined;
  const fee = (value: string | number | null | undefined) =>
    value == null || value === "" || (international && !currency)
      ? "—" : formatCurrency(Number(value), currency);
  const details = [
    ["Duration", course.duration || "—"],
    [international ? "Application Fee" : "Admission Fee", fee(international ? course.applicationFee : course.admissionFee)],
    [international ? "Yearly Tuition" : studentType === "Domestic" ? "Tuition Fee" : "Course Fee", fee(international ? course.yearlyTuition : course.courseFee)],
    [international ? "Yearly Non-Tuition" : "Semester Fee", fee(international ? course.yearlyNonTuition : course.semesterFee)],
  ];
  const canManage = !finder && session?.user.role?.toLowerCase() === "admin";
  if (international || canManage) details.push(["Status", course.isActive ? "Enabled" : "Disabled"]);
  return (
    <PageContainer>
      <SidebarCountsSync counts={result.sidebarCounts} />
      <PageHeader title={course.name} actions={<>
        <Button asChild variant="outline"><Link href={`/${section}/${finder ? "course-finder" : "courses"}`}>Back to courses</Link></Button>
        {canManage && <Button asChild><Link href={`/${section}/courses/${id}/edit`}>Edit course</Link></Button>}
      </>} />
      <Card><CardContent className="space-y-6 pt-6">
        {course.description && <p className="whitespace-pre-wrap text-muted-foreground">{course.description}</p>}
        <dl className="grid gap-6 sm:grid-cols-2">
          {details.map(([label, value]) => <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>)}
        </dl>
      </CardContent></Card>
    </PageContainer>
  );
}
