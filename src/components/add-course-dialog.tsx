"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCourse, updateCourse } from "@/server/actions/data-management";
import type { Course, StudentType } from "@/types/data-management";

export const courseSchema = z.object({
  studentType: z.enum(["Domestic", "International"]),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  duration: z.string().optional(),
  courseFee: z.coerce.number().min(1, "Course Fee is required"),
  admissionFee: z.coerce.number().min(1, "Admission Fee is required"),
  semesterFee: z.coerce
    .number()
    .min(0, "Semester Fee must be 0 or more")
    .optional()
    .nullable(),
});

export type CourseForm = z.infer<typeof courseSchema>;

export type EditableCourse = Pick<Course, "id" | "name" | "description" | "duration" | "courseFee" | "admissionFee" | "semesterFee">;

interface CreateCourseFormProps {
  course?: EditableCourse;
  studentType?: StudentType;
  onClose: () => void;
  onSuccess: () => void;
}

const fees = [
  { name: "courseFee", label: "Course Fee" },
  { name: "admissionFee", label: "Admission Fee" },
  { name: "semesterFee", label: "Semester Fee (optional)" },
] as const;

export function CreateCourseForm({ course, studentType, onClose, onSuccess }: CreateCourseFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CourseForm>({
    resolver: zodResolver(courseSchema),
    defaultValues: course ? {
      studentType,
      name: course.name,
      description: course.description ?? "",
      duration: course.duration ?? "",
      courseFee: Number(course.courseFee ?? 0),
      admissionFee: Number(course.admissionFee ?? 0),
      semesterFee: course.semesterFee == null ? null : Number(course.semesterFee),
    } : { studentType },
  });

  async function submit(values: CourseForm) {
    try {
      const input = { ...values, studentType: studentType ?? values.studentType };
      const result = course
        ? await updateCourse({ ...input, id: course.id })
        : await createCourse(input);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(course ? "Course updated successfully" : "Course created successfully");
      onClose();
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save course");
    }
  }

  const submitLabel = course ? "Save changes" : "Create";
  const busyLabel = course ? "Saving…" : "Creating…";

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="course-name">Name</Label>
        <Input id="course-name" {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="course-type">{studentType ? "Course Type" : "Student Type *"}</Label>
        {studentType ? (
          <Input id="course-type" readOnly {...register("studentType")} className="bg-muted" />
        ) : (
          <select id="course-type" className="h-9 w-full rounded-md border bg-background px-3 text-sm" {...register("studentType")}>
            <option value="">Select student type</option>
            <option>Domestic</option>
            <option>International</option>
          </select>
        )}
        {errors.studentType && <p className="text-sm text-destructive">Select a student type</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="course-description">Description</Label>
        <Textarea id="course-description" {...register("description")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="course-duration">Duration</Label>
        <Input id="course-duration" {...register("duration")} />
      </div>
      {fees.map(({ name, label }) => (
        <div className="space-y-2" key={name}>
          <Label htmlFor={name}>{label}</Label>
          <Input id={name} type="number" step="0.01" {...register(name)} />
          {errors[name] && <p className="text-sm text-destructive">{errors[name].message}</p>}
        </div>
      ))}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? busyLabel : submitLabel}</Button>
      </div>
    </form>
  );
}

export function CourseDialog({ studentType, course }: { studentType: StudentType; course?: EditableCourse }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {course ? (
          <Button type="button" variant="outline" size="icon" className="size-9 rounded-full"
            aria-label={`Edit ${course.name}`} title="Edit course">
            <Pencil aria-hidden="true" />
          </Button>
        ) : (
          <Button><Plus /> Add Course</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{course ? "Edit Course" : "Add Course"}</DialogTitle>
          <DialogDescription>
            {course ? "Update the details for " + course.name + "." : "Add a course to the " + studentType + " section."}
          </DialogDescription>
        </DialogHeader>
        <CreateCourseForm course={course} studentType={studentType} onClose={() => setOpen(false)} onSuccess={() => router.refresh()} />
      </DialogContent>
    </Dialog>
  );
}
