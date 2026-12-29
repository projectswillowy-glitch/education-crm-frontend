"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addInternationalCourseOption, internationalCourseForm } from "@/server/actions/international-course";
import { optionLabels, type CourseOption } from "@/types/international-course";

const selectStyle = "h-10 w-full rounded-lg border bg-background px-3 text-sm";

export function InternationalCourseOptions() {
  const [kind, setKind] = useState<CourseOption["kind"]>("university");
  const [parentId, setParentId] = useState("");
  const [options, setOptions] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const categories = options.filter(option => option.kind === "category");
  const items = options.filter(option => option.kind === kind && option.parentId === parentId);

  async function load() {
    setLoading(true);
    try {
      const data = await internationalCourseForm();
      setOptions(data.options);
    } catch {
      toast.error("Could not load international course options");
    } finally {
      setLoading(false);
    }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (!name || saving) return;
    setSaving(true);
    try {
      const result = await addInternationalCourseOption({ kind, name, parentId });
      if (!result.options) {
        toast.error(result.error);
        return;
      }
      setOptions(result.options);
      form.reset();
      toast.success(optionLabels[kind] + " added");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog onOpenChange={open => { if (open) void load(); }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-fit"><Plus /> International Course Options</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>International Course Options</DialogTitle>
          <DialogDescription>Manage the choices available when adding international courses.</DialogDescription>
        </DialogHeader>
        <Label htmlFor="option-kind">List</Label>
        <select id="option-kind" className={selectStyle} disabled={saving} value={kind}
          onChange={event => {
            setKind(event.target.value as CourseOption["kind"]);
            setParentId("");
          }}>
          {Object.entries(optionLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        {kind === "subcategory" && (
          <>
            <Label htmlFor="option-category">Parent category</Label>
            <select id="option-category" value={parentId} className={selectStyle} disabled={saving}
              onChange={event => setParentId(event.target.value)}>
              <option value="">Select category</option>
              {categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}
            </select>
          </>
        )}
        <form key={kind + parentId} onSubmit={add} className="space-y-2">
          <Label htmlFor="option-name">{optionLabels[kind]} name</Label>
          <div className="flex gap-2">
            <Input name="name" id="option-name" required pattern=".*\S.*" maxLength={150} disabled={saving} />
            <Button disabled={saving || loading || (kind === "subcategory" && !parentId)}>{saving ? "Adding…" : "Add"}</Button>
          </div>
        </form>
        {loading ? <p role="status">Loading…</p> : (
          <ul className="max-h-52 divide-y overflow-y-auto text-sm">
            {items.map(item => <li key={item.id} className="py-2">{item.name}</li>)}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
