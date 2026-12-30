"use client";

import { useState } from "react";
import Link from "next/link";
import { RecordLink } from "@/components/ui/record-link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, Pencil, Plus, Search } from "lucide-react";
import type { EditableCourse } from "./add-course-dialog";
import { DeleteCourseDialog } from "./delete-course-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { StudentType } from "@/types/data-management";

export type CourseRow = EditableCourse & {
  studentType?: StudentType | null;
  isActive?: boolean;
  currency?: string;
  applicationFee?: string;
  yearlyTuition?: string;
  yearlyNonTuition?: string;
};

interface CourseListProps {
  courses: CourseRow[] | null;
  studentType: StudentType;
  finder: boolean;
  canManage: boolean;
  onRetry?: () => void;
}

function localFee(value?: string, currency?: string) {
  return value && currency ? formatCurrency(Number(value), currency) : "—";
}

function fee(amount?: number | null) {
  return amount == null ? "—" : formatCurrency(Number(amount));
}

export function CourseList({ courses, studentType, finder, canManage, onRetry }: CourseListProps) {
  const section = studentType.toLowerCase();
  const international = !finder && studentType === "International";
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(finder ? params.get("q") || "" : "");
  const query = search.trim().toLowerCase();
  const matches = courses?.filter(course =>
    course.studentType === studentType &&
    (course.name.toLowerCase().includes(query) || course.description?.toLowerCase().includes(query))
  );

  function switchCategory(value: string) {
    const suffix = search ? "?q=" + encodeURIComponent(search) : "";
    router.push("/" + value.toLowerCase() + "/course-finder" + suffix);
  }

  return (
    <PageContainer>
      <PageHeader
        title={finder ? "Course Finder" : studentType + " Courses"}
        actions={!finder && (
          <>
            <Button asChild variant="outline">
              <Link href={"/" + studentType.toLowerCase() + "/course-finder"}><Search /> Course Finder</Link>
            </Button>
            {canManage && <Button asChild><Link href={`/${section}/courses/create`}><Plus /> Add Course</Link></Button>}
          </>
        )}
      />
      {finder && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" className="pl-9" aria-label="Search courses"
              placeholder="Search by course name or description" value={search}
              onChange={event => setSearch(event.target.value)} />
          </div>
          <Select value={studentType} onValueChange={switchCategory}>
            <SelectTrigger aria-label="Course category" className="w-full sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Domestic">Domestic</SelectItem>
              <SelectItem value="International">International</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      {!matches ? (
        <EmptyState icon={BookOpen} title="Could not load courses"
          action={<Button variant="outline" onClick={onRetry || (() => router.refresh())}>Retry</Button>} />
      ) : !matches.length ? (
        <EmptyState icon={BookOpen}
          title={query ? "No matching courses" : "No active " + studentType.toLowerCase() + " courses"}
          description={query ? "Try a different course name or description." : undefined} />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="pl-5">Course</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">{international ? "Application Fee" : "Admission Fee"}</TableHead>
                <TableHead className="text-right">{international ? "Yearly Tuition" : studentType === "Domestic" ? "Tuition Fee" : "Course Fee"}</TableHead>
                <TableHead className="pr-5 text-right">{international ? "Yearly Non-Tuition" : "Semester Fee"}</TableHead>
                {(international || canManage) && <TableHead>Status</TableHead>}
                {canManage && <TableHead className="pr-5 text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map(course => (
                <TableRow key={course.id} className="relative">
                  <TableCell className="min-w-52 max-w-lg py-4 pl-5 whitespace-normal">
                    <RecordLink href={`/${section}/courses/${course.id}${finder ? "?finder=1" : ""}`} className="font-semibold">{course.name}</RecordLink>
                    {course.description && <p className="mt-1 text-sm text-muted-foreground">{course.description}</p>}
                  </TableCell>
                  <TableCell>{course.duration || "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{international ? localFee(course.applicationFee, course.currency) : fee(course.admissionFee)}</TableCell>
                  <TableCell className="text-right tabular-nums">{international ? localFee(course.yearlyTuition, course.currency) : fee(course.courseFee)}</TableCell>
                  <TableCell className="pr-5 text-right tabular-nums">{international ? localFee(course.yearlyNonTuition, course.currency) : fee(course.semesterFee)}</TableCell>
                  {(international || canManage) && <TableCell>{course.isActive ? "Enabled" : "Disabled"}</TableCell>}
                  {canManage && (
                    <TableCell className="relative z-20 pr-5">
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="outline" size="icon" className="size-9 rounded-full">
                            <Link href={`/${section}/courses/${course.id}/edit`} aria-label={`Edit ${course.name}`} title="Edit course">
                              <Pencil aria-hidden="true" />
                            </Link>
                          </Button>
                        <DeleteCourseDialog course={course} />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </PageContainer>
  );
}
