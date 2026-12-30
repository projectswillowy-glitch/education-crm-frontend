"use client";
import { invalidateListCaches } from "@/lib/list-client-cache";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import type { JSONContent } from "@tiptap/react";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CourseEditor } from "@/components/international-course/course-editor";
import { saveDomesticCourse } from "@/server/actions/domestic-course";
import { domesticLabels, extraFees, type DomesticInput, type DomesticOption, type DomesticRecord, type DomesticKind } from "@/types/domestic-course";

export function DomesticCourseForm({ course, options }: { course: DomesticRecord | null; options: DomesticOption[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [document, setDocument] = useState<JSONContent | undefined>(course?.domestic?.details.courseDetails);
  const previous = course?.domestic?.details;
  const duration = course?.duration?.match(/^(\d+) months?$/i)?.[1] ?? "";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const fee = (name: string) => String(form.get(name) ?? "").trim();
    const input: DomesticInput = {
      ...(course ? { id: course.id } : {}),
      name: fee("name"),
      durationMonths: fee("durationMonths") ? Number(fee("durationMonths")) : null,
      isActive: fee("isActive") === "true",
      admissionFee: fee("admissionFee"),
      courseFee: fee("courseFee"),
      semesterFee: fee("semesterFee") || null,
      details: {
        college: fee("college"), studyLevel: fee("studyLevel"), degree: fee("degree"),
        ...(document ? { courseDetails: document } : {}),
        applicationFee: fee("applicationFee"),
        hostelApplicationFee: fee("hostelApplicationFee"),
        hostelFee: fee("hostelFee"),
        cautionDeposit: fee("cautionDeposit"),
        booksAndUniform: fee("booksAndUniform"),
        otherFee: fee("otherFee"),
      },
    };
    setSaving(true);
    const result = await saveDomesticCourse(input);
    setSaving(false);
    if ("error" in result) { toast.error(result.error); return; }
    invalidateListCaches();
      toast.success("Domestic course saved");
    router.push("/domestic/courses");
    router.refresh();
  }
  function option(kind: DomesticKind) {
    return <div className="space-y-2"><Label htmlFor={kind}>{domesticLabels[kind]} *</Label>
      <select id={kind} name={kind} required defaultValue={previous?.[kind] ?? ""} className="h-10 w-full rounded-xl border bg-background px-3 text-sm">
        <option value="">Select {domesticLabels[kind]}</option>
        {options.filter(item => item.kind === kind).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></div>;
  }
  function amount(name: string, label: string, value?: string | null, required = true) {
    return <div className="space-y-2"><Label htmlFor={name}>{label}{required && " *"}</Label>
      <Input id={name} name={name} type="number" min="0" step="0.0001" required={required} defaultValue={value ?? (required ? "0.00" : "")} /></div>;
  }
  return <PageContainer maxWidth="narrow">
    <PageHeader title={course ? "Edit Domestic Course" : "Add Domestic Course"} actions={<Button asChild variant="outline"><Link href="/domestic/courses"><ArrowLeft /> Back to courses</Link></Button>} />
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="name">Title *</Label><Input id="name" name="name" required maxLength={250} defaultValue={course?.name ?? ""} /></div>
        {option("college")}{option("studyLevel")}{option("degree")}
        <div className="space-y-2"><Label htmlFor="durationMonths">Duration (Months)</Label><Input id="durationMonths" name="durationMonths" type="number" min="1" step="1" defaultValue={duration} /></div>
        <div className="sm:col-span-2"><CourseEditor label="Course Details" value={document} onChange={setDocument} /></div>
        <div className="space-y-2"><Label htmlFor="isActive">Status</Label><select id="isActive" name="isActive" defaultValue={String(course?.isActive ?? true)} className="h-10 w-full rounded-xl border bg-background px-3 text-sm"><option value="true">Enabled</option><option value="false">Disabled</option></select></div>
        {amount("applicationFee", "Application Fee", previous?.applicationFee)}
        {amount("admissionFee", "Admission Fee", course?.admissionFee)}
        {amount("courseFee", "Tuition Fee", course?.courseFee)}
        {amount("hostelApplicationFee", "Hostel Application Fee", previous?.hostelApplicationFee)}
        {amount("hostelFee", "Hostel Fee", previous?.hostelFee)}
        {amount("cautionDeposit", "Caution Deposit", previous?.cautionDeposit)}
        {amount("booksAndUniform", "Books and Uniform", previous?.booksAndUniform)}
        {amount("otherFee", "Other Fee", previous?.otherFee)}
        {course?.semesterFee != null && amount("semesterFee", "Semester Fee", course.semesterFee, false)}
      </div>
      <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Submit"}</Button>
      <p className="text-sm text-muted-foreground">All fees must be in the local currency of the college.</p>
    </form>
  </PageContainer>;
}

