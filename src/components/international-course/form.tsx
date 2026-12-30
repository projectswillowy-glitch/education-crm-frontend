"use client";

import { invalidateListCaches } from "@/lib/list-client-cache";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { saveInternationalCourse } from "@/server/actions/international-course";
import type { InternationalCourseFormData, InternationalCourseInput } from "@/types/international-course";
import { CourseEditor } from "./course-editor";
import { OptionPicker } from "./option-picker";

const listPath = "/international/courses";
const selectStyle = "h-10 w-full rounded-xl border bg-background px-3 text-sm";
const currencyCodes = Intl.supportedValuesOf("currency");
const currencyNames = new Intl.DisplayNames("en", { type: "currency" });
const regionNames = new Intl.DisplayNames("en", { type: "region" });
const countries = (
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ").map(code => ({ code, name: regionNames.of(code) || code })).sort((a, b) => a.name.localeCompare(b.name, "en"));

const tests = [
  ["ielts", "IELTS Score"], ["ieltsMinimum", "IELTS Minimum per Band"],
  ["toefl", "TOEFL Score"], ["toeflMinimum", "TOEFL Minimum per Section"],
  ["pte", "PTE Score"], ["pteMinimum", "PTE Minimum per Skill"],
  ["gre", "GRE Score"], ["gmat", "GMAT Score"], ["det", "DET Score"],
] as const;
const fees = [
  ["applicationFee", "Application Fee"], ["yearlyTuition", "Tuition Fee (Yearly)"],
  ["yearlyNonTuition", "Non-Tuition Fee (Yearly)"],
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="gap-5 p-5 shadow-none sm:p-6">
      <h2 className="border-b pb-4 text-lg font-semibold tracking-tight">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

function Field({ label, name, children, wide }: { label: string; name: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "min-w-0 space-y-2 sm:col-span-2" : "min-w-0 space-y-2"}>
      <Label htmlFor={name}>{label}</Label>
      {children}
    </div>
  );
}

function durationInMonths(duration?: string | null) {
  const match = duration?.trim().match(/^(\d+)\s*(months?|years?)?$/i);
  if (!match) return null;
  return Number(match[1]) * (match[2]?.toLowerCase().startsWith("year") ? 12 : 1);
}

export function InternationalCourseForm({ course, options }: InternationalCourseFormData) {
  const router = useRouter();
  const [error, setError] = useState("");
  const existing = course?.international?.details;
  const { register, control, handleSubmit, watch, setValue, getValues, formState: { errors, isSubmitting } } = useForm<InternationalCourseInput>({
    defaultValues: {
      name: course?.name ?? "",
      isActive: course?.isActive ?? true,
      durationMonths: durationInMonths(course?.duration),
      details: {
        categoryId: "", subcategoryId: "", studyLevelId: "", universityId: "",
        intakes: [{ month: "", deadline: "" }], excludedCountries: [],
        ...existing,
      },
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "details.intakes" });
  const categoryId = watch("details.categoryId");
  const scholarship = watch("details.scholarship");
  const hasFees = watch(["details.applicationFee", "details.yearlyTuition", "details.yearlyNonTuition"]).some(Boolean);

  function picker(kind: "category" | "subcategory" | "university" | "studyLevel") {
    const path = `details.${kind}Id` as const;
    register(path, { required: "Select an option" });
    return (
      <OptionPicker kind={kind} options={options} value={watch(path)}
        parentId={kind === "subcategory" ? categoryId : undefined}
        error={errors.details?.[`${kind}Id`]?.message}
        onChange={id => {
          if (kind === "category" && id !== categoryId) setValue("details.subcategoryId", "");
          setValue(path, id, { shouldDirty: true, shouldValidate: true });
        }} />
    );
  }

  function choice(name: "practicalWork" | "extendedVisa" | "regionalLocation" | "scholarship", label: string) {
    return (
      <Field name={name} label={label}>
        <select id={name} className={selectStyle} {...register(`details.${name}`)}>
          <option value="">Select</option>
          <option>Yes</option>
          <option>No</option>
        </select>
      </Field>
    );
  }

  function notes(name: "entryRequirements" | "eslDetails" | "remarks" | "occupationOutcome" | "scholarshipDetails", label: string) {
    return (
      <Field label={label} name={name} wide>
        <Textarea id={name} rows={3} maxLength={12000} {...register(`details.${name}`)} />
      </Field>
    );
  }

  async function submit(input: InternationalCourseInput) {
    setError("");
    try {
      const result = await saveInternationalCourse({ ...input, id: course?.id });
      if (!result.id) {
        setError(result.error || "Could not save course.");
        return;
      }
      invalidateListCaches();
      toast.success(course ? "International course updated" : "International course added");
      router.push(listPath);
    } catch {
      setError("Could not save the course. Please try again.");
    }
  }

  return (
    <PageContainer maxWidth="narrow">
      <PageHeader title={course ? "Edit International Course" : "Add International Course"}
        actions={<Button asChild variant="outline"><Link href={listPath}><ArrowLeft /> Back to courses</Link></Button>} />
      <form onSubmit={handleSubmit(submit, () => setError("Complete the required fields highlighted above."))} className="space-y-5">
        <Section title="Course and university">
          <Field name="name" label="Title *" wide>
            <Input id="name" required maxLength={250} pattern=".*\S.*" {...register("name")} />
          </Field>
          {picker("category")}
          {picker("subcategory")}
          {picker("university")}
          {picker("studyLevel")}
          <Field name="campus" label="Campus/City">
            <Input id="campus" maxLength={500} {...register("details.campus")} />
          </Field>
          <Field name="duration" label="Duration (Months)">
            <Input id="duration" type="number" min={1} step={1}
              {...register("durationMonths", { setValueAs: value => value === "" ? null : Number(value) })} />
            {course?.duration && !durationInMonths(course.duration) && (
              <p className="text-xs text-muted-foreground">Current duration: {course.duration}. Enter the duration in months.</p>
            )}
          </Field>
          <div className="space-y-3 sm:col-span-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex flex-wrap items-end gap-3">
                <div className="min-w-40 flex-1">
                  <Field label="Intake *" name={"month-" + index}>
                    <Input type="month" id={"month-" + index} required placeholder="YYYY-MM"
                      {...register(`details.intakes.${index}.month`, {
                        validate: value => fields.every((_, i) => i === index || getValues(`details.intakes.${i}.month`) !== value) || "This intake is already listed",
                      })} />
                  </Field>
                </div>
                <div className="min-w-44 flex-1">
                  <Field label="University Application Deadline" name={"deadline-" + index}>
                    <Input type="date" id={"deadline-" + index} {...register(`details.intakes.${index}.deadline`)} />
                  </Field>
                </div>
                {fields.length > 1 && <Button type="button" variant="outline" size="icon"
                  aria-label={"Remove intake " + (index + 1)} onClick={() => remove(index)}><Trash2 /></Button>}
                {errors.details?.intakes?.[index]?.month && (
                  <p className="w-full text-xs text-destructive">{errors.details.intakes[index]?.month?.message}</p>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" disabled={fields.length >= 60}
              onClick={() => append({ month: "", deadline: "" })}><Plus /> Add intake</Button>
          </div>
          <p className="text-xs text-muted-foreground sm:col-span-2">
            Add dropdown options in <Link href="/admin/data-management" target="_blank" rel="noopener noreferrer"
              className="underline">Data Management → Courses</Link>. Reload this form after adding options.
          </p>
        </Section>

        <Section title="Curriculum and careers">
          <div className="space-y-2 sm:col-span-2">
            <h3 className="text-sm font-medium">Course Details</h3>
            <CourseEditor label="Course Details" value={existing?.courseDetails ?? (course?.description ? {
              type: "doc",
              content: course.description.split("\n").map(line => ({
                type: "paragraph", content: line ? [{ type: "text", text: line }] : [],
              })),
            } : undefined)} onChange={value => setValue("details.courseDetails", value, { shouldDirty: true })} />
          </div>
          {notes("occupationOutcome", "Occupation Outcome")}
          {choice("practicalWork", "Practical Work")}
          <div className="space-y-2 sm:col-span-2">
            <h3 className="text-sm font-medium">Course Content/Learning</h3>
            <CourseEditor label="Course Content/Learning" value={existing?.courseContent}
              onChange={value => setValue("details.courseContent", value, { shouldDirty: true })} />
          </div>
        </Section>

        <Section title="Entry requirements">
          {notes("entryRequirements", "Entry Requirements")}
          <Field name="backlogRange" label="Backlog Range">
            <Input id="backlogRange" maxLength={500} {...register("details.backlogRange")} />
          </Field>
          {notes("eslDetails", "ESL/ELP Details")}
        </Section>

        <Section title="Test scores">
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-4">
            {tests.map(([key, label]) => (
              <Field key={key} label={label} name={key}>
                <Input id={key} type="number" min={0} max={999} step="0.01" {...register(`details.${key}`)} />
              </Field>
            ))}
          </div>
        </Section>

        <Section title="Applications and eligibility">
          <Field name="applicationMode" label="University Application Mode">
            <Input id="applicationMode" maxLength={500} {...register("details.applicationMode")} />
          </Field>
          <Field name="website" label="Website URL">
            <Input id="website" placeholder="https://" type="url" pattern="https?://.*" {...register("details.website")} />
          </Field>
          {choice("extendedVisa", "Qualifies for Extended Visa")}
          {choice("regionalLocation", "Regional Location")}
          <Field name="excludedCountries" label="Countries Whose Students Are Not Accepted" wide>
            <select multiple id="excludedCountries" className="h-36 w-full rounded-xl border bg-background p-2 text-sm"
              {...register("details.excludedCountries")}>
              {countries.map(({ code, name }) => <option value={code} key={code}>{name}</option>)}
            </select>
          </Field>
          {notes("remarks", "Remarks")}
        </Section>

        <Section title="Fees and scholarships">
          <Field name="currency" label={hasFees ? "Currency *" : "Currency"}>
            <select id="currency" required={hasFees} className={selectStyle} {...register("details.currency")}>
              <option value="">Select currency</option>
              {currencyCodes.map(code => <option value={code} key={code}>{code} · {currencyNames.of(code)}</option>)}
            </select>
          </Field>
          {fees.map(([name, label]) => (
            <Field key={name} label={label} name={name}>
              <Input type="number" step="0.0001" min="0" max="999999999999.9999" id={name} {...register(`details.${name}`)} />
            </Field>
          ))}
          <p className="text-xs text-muted-foreground sm:col-span-2">Enter all fees in the local currency of the institution.</p>
          {choice("scholarship", "Scholarship Available")}
          {scholarship === "Yes" && notes("scholarshipDetails", "Scholarship Details")}
          <Field name="courseStatus" label="Status">
            <select id="courseStatus" className={selectStyle} {...register("isActive", {
              setValueAs: value => value === true || value === "true",
            })}>
              <option value="true">Enabled</option>
              <option value="false">Disabled</option>
            </select>
          </Field>
        </Section>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild><Link href={listPath}>Cancel</Link></Button>
          <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : course ? "Save changes" : "Create course"}</Button>
        </div>
      </form>
    </PageContainer>
  );
}
