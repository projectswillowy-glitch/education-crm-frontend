"use client";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addDomesticCourseOption, domesticCourseForm } from "@/server/actions/domestic-course";
import { domesticLabels, type DomesticKind, type DomesticOption } from "@/types/domestic-course";

export function DomesticCourseOptions() {
  const [kind, setKind] = useState<DomesticKind>("college");
  const [options, setOptions] = useState<DomesticOption[]>([]);
  const [saving, setSaving] = useState(false);
  async function load() {
    try { setOptions((await domesticCourseForm()).options); }
    catch { toast.error("Could not load domestic course options"); }
  }
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    if (!name) return;
    setSaving(true);
    const result = await addDomesticCourseOption({ kind, name });
    setSaving(false);
    if ("error" in result) { toast.error(result.error); return; }
    setOptions(result.options);
    form.reset();
    toast.success(domesticLabels[kind] + " added");
  }
  return <Dialog onOpenChange={open => { if (open) void load(); }}>
    <DialogTrigger asChild><Button variant="outline" className="w-fit"><Plus /> Domestic Course Options</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>Domestic Course Options</DialogTitle><DialogDescription>Manage colleges, study levels and degrees for domestic courses.</DialogDescription></DialogHeader>
      <Label htmlFor="domestic-kind">List</Label>
      <select id="domestic-kind" value={kind} onChange={event => setKind(event.target.value as DomesticKind)} className="h-10 rounded-lg border bg-background px-3 text-sm">
        {Object.entries(domesticLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <form onSubmit={add} className="flex gap-2"><Input name="name" aria-label={"New " + domesticLabels[kind]} required maxLength={150} /><Button type="submit" disabled={saving}>Add</Button></form>
      <div className="max-h-60 overflow-y-auto">{options.filter(item => item.kind === kind).map(item => <div key={item.id} className="border-b py-2 text-sm">{item.name}</div>)}</div>
    </DialogContent>
  </Dialog>;
}

