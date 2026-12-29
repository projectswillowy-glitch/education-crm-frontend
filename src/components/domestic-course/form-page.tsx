import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { domesticCourseForm } from "@/server/actions/domestic-course";
import { DomesticCourseForm } from "./form";

export async function DomesticCoursePage({ id }: { id?: string }) {
  const session = await auth.api.getSession();
  if (session?.user.role?.toLowerCase() !== "admin") redirect("/domestic/courses");
  const data = await domesticCourseForm(id);
  return <DomesticCourseForm key={id || "new"} {...data} />;
}
