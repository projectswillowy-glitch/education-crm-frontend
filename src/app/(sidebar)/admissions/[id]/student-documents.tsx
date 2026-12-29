"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Files, Upload, Eye, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StudentFile {
  id: string;
  category: string;
  fileName: string;
  notes: string | null;
  course: string | null;
  college: string | null;
  createdAt: string;
}

export interface StudentDocumentData {
  documentGroups: { title: string; items: string[]; perCourse?: boolean }[];
  documents: StudentFile[];
}

type Selection = { category: string; perCourse?: boolean; file?: StudentFile };

export function StudentDocuments({
  admissionId, documentGroups, documents,
}: StudentDocumentData & { admissionId: string }) {
  const router = useRouter();
  const [files, setFiles] = useState(documents);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function open(next: Selection | null) {
    setError("");
    setSelection(next);
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !selection) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    if (!(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024) {
      setError("Choose a file up to 5 MB.");
      return;
    }
    data.set("admissionId", admissionId);
    data.set("category", selection.category);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/student-documents", {
        method: "POST",
        headers: { "X-Student-Document": "upload" },
        body: data,
      });
      const saved = await response.json();
      if (!response.ok || !saved.id) throw new Error(saved.message || "Upload failed");
      setFiles(current => [...current, saved]);
      open(null);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const current = selection?.file;
  const pdfOnly = selection?.category.endsWith("(Single PDF)");
  const params = new URLSearchParams({ admissionId, documentId: current?.id ?? "" });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Files className="h-5 w-5" /> Documents
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {!documentGroups?.length && (
          <p className="text-sm text-muted-foreground">Select a student type to see the document checklist.</p>
        )}
        {documentGroups?.map(group => (
          <section key={group.title} className="space-y-2">
            <h3 className="text-sm font-semibold">{group.title}</h3>
            <ul className="divide-y rounded-lg border">
              {group.items.map(category => {
                const uploaded = files.filter(file => file.category === category);
                return (
                  <li key={category} className="space-y-2 p-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span>{category}</span>
                      <Button size="sm" variant="outline" onClick={() => open({ category, perCourse: group.perCourse })}
                        aria-label={`Input ${category}`}>
                        <Upload className="h-4 w-4" /> {uploaded.length ? "Add another" : "Input"}
                      </Button>
                    </div>
                    {uploaded.map(file => (
                      <div key={file.id} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          {group.perCourse && <p className="font-medium">{file.course} · {file.college}</p>}
                          <p className="break-all text-muted-foreground">{file.fileName}</p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => open({ category, file })}
                          aria-label={`View ${file.fileName}`}>
                          <Eye className="h-4 w-4" /> View
                        </Button>
                      </div>
                    ))}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </CardContent>
      <Dialog open={!!selection} onOpenChange={value => { if (!value && !saving) open(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selection?.category}</DialogTitle>
            <DialogDescription className="break-all">
              {current?.fileName || (pdfOnly ? "Single PDF, up to 5 MB" : "PDF, JPG or PNG, up to 5 MB")}
            </DialogDescription>
          </DialogHeader>
          {current ? (
            <div className="space-y-4 text-sm">
              <p>Uploaded {new Date(current.createdAt).toLocaleDateString()}</p>
              {current.course && <p>{current.course} · {current.college}</p>}
              {current.notes && <p className="whitespace-pre-wrap break-words">{current.notes}</p>}
              <Button asChild>
                <a href={`/api/student-documents?${params}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" /> Open document
                </a>
              </Button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={upload}>
              {selection?.perCourse && (
                <>
                  <Label htmlFor="doc-course">Course *</Label>
                  <Input id="doc-course" name="course" required maxLength={200} />
                  <Label htmlFor="doc-college">College *</Label>
                  <Input id="doc-college" name="college" required maxLength={200} />
                </>
              )}
              <Label htmlFor="doc-file">File *</Label>
              <Input id="doc-file" name="file" type="file" required
                accept={pdfOnly ? ".pdf" : ".pdf,.jpg,.jpeg,.png"} />
              <Label htmlFor="doc-notes">Document details (optional)</Label>
              <Textarea id="doc-notes" name="notes" maxLength={2000} rows={3} />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="outline" disabled={saving} onClick={() => open(null)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Uploading..." : "Save document"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
