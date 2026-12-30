"use client";

import { invalidateListCaches } from "@/lib/list-client-cache";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteUnusedCourse } from "@/server/actions/data-management";
import type { Course } from "@/types/data-management";

export function DeleteCourseDialog({ course }: { course: Pick<Course, "id" | "name"> }) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function confirmDelete() {
    setDeleting(true);
    try {
      const result = await deleteUnusedCourse({ id: course.id });
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      invalidateListCaches();
      toast.success("Course deleted successfully");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Could not delete course. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={value => { if (!deleting) setOpen(value); }}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="icon"
          className="size-9 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete ${course.name}`} title="Delete course">
          <Trash2 aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete course?</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            Delete <strong>{course.name}</strong> permanently? Courses linked to admissions, enquiries or receipts cannot be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
