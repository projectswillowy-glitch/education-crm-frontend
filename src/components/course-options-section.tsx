"use client";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { internationalCourseForm, addInternationalCourseOption } from "@/server/actions/international-course";
import { domesticCourseForm, addDomesticCourseOption } from "@/server/actions/domestic-course";
import { optionLabels, type CourseOption } from "@/types/international-course";
import { domesticLabels, type DomesticKind, type DomesticOption } from "@/types/domestic-course";

type Section = "international" | "domestic";

export function CourseOptionsSection({ section }: { section: Section }) {
  const international = section === "international";
  const labels = international ? optionLabels : domesticLabels;
  const [kind, setKind] = useState<string>(international ? "university" : "college");
  const selectedLabel = international ? optionLabels[kind as keyof typeof optionLabels] : domesticLabels[kind as DomesticKind];
  const [parentId, setParentId] = useState("");
  const [options, setOptions] = useState<Array<CourseOption | DomesticOption>>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (international ? internationalCourseForm() : domesticCourseForm())
      .then(result => { if (active) setOptions(result.options); })
      .catch(() => toast.error("Could not load course options"))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [international]);

  const categories = options.filter(item => item.kind === "category");
  const visible = options.filter(item =>
    item.kind === kind &&
    (kind !== "subcategory" || ("parentId" in item && item.parentId === parentId)) &&
    item.name.toLowerCase().includes(search.toLowerCase())
  );
  const pageCount = Math.max(1, Math.ceil(visible.length / 10));

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    if (!name) return;
    setSaving(true);
    try {
      const result = international
        ? await addInternationalCourseOption({ kind: kind as CourseOption["kind"], name, parentId })
        : await addDomesticCourseOption({ kind: kind as DomesticKind, name });
      if (!result.options) { toast.error(result.error); return; }
      setOptions(result.options);
      setPage(1);
      form.reset();
      toast.success("Option added");
    } catch {
      toast.error("Could not add option");
    } finally {
      setSaving(false);
    }
  }

  return <div className="space-y-5 rounded-2xl border bg-card p-5">
    <div>
      <h2 className="text-xl font-semibold">{international ? "International Course Options" : "Domestic Course Options"}</h2>
      <p className="text-sm text-muted-foreground">Manage the choices available in the {section} course form.</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2"><Label htmlFor={section + "-kind"}>List</Label>
        <select id={section + "-kind"} value={kind} onChange={event => { setKind(event.target.value); setParentId(""); setSearch(""); setPage(1); }} className="h-10 w-full rounded-lg border bg-background px-3 text-sm">
          {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      {kind === "subcategory" && <div className="space-y-2"><Label htmlFor="option-parent">Category</Label>
        <select id="option-parent" value={parentId} onChange={event => { setParentId(event.target.value); setPage(1); }} className="h-10 w-full rounded-lg border bg-background px-3 text-sm">
          <option value="">Select category</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>}
    </div>
    <form onSubmit={add} className="flex flex-wrap items-end gap-2">
      <div className="min-w-56 flex-1 space-y-2"><Label htmlFor={section + "-name"}>{selectedLabel} name</Label><Input id={section + "-name"} name="name" required maxLength={150} /></div>
      <Button type="submit" disabled={saving || loading || (kind === "subcategory" && !parentId)}>{saving ? "Adding…" : "Add"}</Button>
    </form>
    <div className="space-y-2">
      <Input aria-label="Search options" placeholder="Search options" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
      {loading ? <p role="status">Loading…</p> : visible.length ? <ul className="divide-y rounded-lg border">{visible.slice((page - 1) * 10, page * 10).map(item => <li key={item.id} className="px-3 py-2 text-sm">{item.name}</li>)}</ul> : <p className="py-3 text-sm text-muted-foreground">No options found.</p>}
      <div className="flex items-center justify-between text-sm text-muted-foreground"><span>{visible.length} options · Page {page} of {pageCount}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" size="sm" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</Button></div></div>
    </div>
  </div>;
}

