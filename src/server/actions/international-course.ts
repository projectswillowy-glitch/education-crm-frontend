"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api-client";
import type { CourseOption, InternationalCourseFormData, InternationalCourseInput } from "@/types/international-course";

export async function getInternationalCourses() {
  return backendFetch("/api/v1/workflows/admission-actions/getInternationalCourses", {
    method: "POST", body: JSON.stringify({}),
  });
}

export async function internationalCourseForm(id?: string) {
  return backendFetch<InternationalCourseFormData & { sidebarCounts?: { enquiries: number } }>("/api/v1/workflows/data-management/internationalCourseFormPage", {
    method: "POST", body: JSON.stringify({ id }),
  });
}

export async function addInternationalCourseOption(input: Omit<CourseOption, "id">) {
  try {
    const options = await backendFetch<CourseOption[]>("/api/v1/workflows/data-management/addInternationalCourseOption", {
      method: "POST", body: JSON.stringify(input),
    });
    revalidatePath("/international/courses/create");
    revalidatePath("/international/courses/[id]/edit", "page");
    return { options };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not add option" };
  }
}

export async function saveInternationalCourse(input: InternationalCourseInput) {
  try {
    const result = await backendFetch<{ id: string }>("/api/v1/workflows/data-management/saveInternationalCourse", {
      method: "POST", body: JSON.stringify(input),
    });
    revalidatePath("/international/courses");
    revalidatePath("/international/course-finder");
    revalidatePath("/admin/data-management");
    return { id: result.id };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save course" };
  }
}
