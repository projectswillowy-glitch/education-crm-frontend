"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api-client";
import type { DomesticInput, DomesticOption, DomesticRecord } from "@/types/domestic-course";

export async function domesticCourseForm(id?: string) {
  return backendFetch<{ course: DomesticRecord | null; options: DomesticOption[]; sidebarCounts?: { enquiries: number } }>("/api/v1/workflows/data-management/domesticCourseFormPage", {
    method: "POST", body: JSON.stringify({ id }),
  });
}

export async function addDomesticCourseOption(input: Omit<DomesticOption, "id">) {
  try {
    const options = await backendFetch<DomesticOption[]>("/api/v1/workflows/data-management/addDomesticCourseOption", {
      method: "POST", body: JSON.stringify(input),
    });
    return { options };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not add option" };
  }
}

export async function saveDomesticCourse(input: DomesticInput) {
  try {
    const result = await backendFetch<{ id: string }>("/api/v1/workflows/data-management/saveDomesticCourse", {
      method: "POST", body: JSON.stringify(input),
    });
    revalidatePath("/domestic/courses");
    revalidatePath("/domestic/course-finder");
    revalidatePath("/admin/data-management");
    return { id: result.id };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save course" };
  }
}
