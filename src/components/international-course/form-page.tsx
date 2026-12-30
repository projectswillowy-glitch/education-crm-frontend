import { SidebarCountsSync } from '@/components/sidebar-counts-sync';
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { internationalCourseForm } from "@/server/actions/international-course";
import { InternationalCourseForm } from "./form";

export async function InternationalCoursePage({ id }: { id?: string }) {
  const session = await auth.api.getSession();
  if (session?.user.role?.toLowerCase() !== "admin") redirect("/international/courses");
  const data = await internationalCourseForm(id);
  return <><SidebarCountsSync counts={data.sidebarCounts} /><InternationalCourseForm key={id || "new"} {...data} /></>;
}
