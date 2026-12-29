import { auth } from "@/lib/auth";
import { getAllCourses } from "@/server/actions/data-management";
import type { Course } from "@/types/data-management";
import { getInternationalCourses } from "@/server/actions/international-course";
import { getCoursesForAdmission } from "@/server/actions/admission-actions";
import type { StudentType } from "@/types/data-management";
import { CourseList } from "./course-list";

interface CourseBrowserProps {
  studentType: StudentType;
  finder?: boolean;
}

export async function CourseBrowser({ studentType, finder = false }: CourseBrowserProps) {
  if (!finder && studentType === "International") {
    const [courses, session] = await Promise.all([
      getInternationalCourses().catch(() => null),
      auth.api.getSession(),
    ]);
    return <CourseList courses={courses} studentType={studentType} finder={false}
      canManage={session?.user.role?.toLowerCase() === "admin"} />;
  }

  const [result, session] = await Promise.all([
    getCoursesForAdmission(),
    finder ? null : auth.api.getSession(),
  ]);
  const canManage = session?.user.role?.toLowerCase() === "admin";
  if (canManage && studentType === "Domestic") {
    const all = await getAllCourses();
    const domestic = all.success ? (all.data as Course[]).filter(course => course.studentType === "Domestic") : null;
    return <CourseList courses={domestic} studentType="Domestic" finder={false} canManage />;
  }
  const courses = result.data?.success ? result.data.data : null;
  return <CourseList courses={courses} studentType={studentType} finder={finder} canManage={canManage} />;
}
