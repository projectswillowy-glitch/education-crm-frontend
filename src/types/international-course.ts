import type { JSONContent } from "@tiptap/react";

export const optionLabels = {
  university: "University",
  category: "Category",
  subcategory: "Subcategory",
  studyLevel: "Study Level",
} as const;

export interface CourseOption {
  id: string;
  kind: keyof typeof optionLabels;
  name: string;
  parentId: string;
}

export interface InternationalDetails {
  categoryId: string;
  subcategoryId: string;
  universityId: string;
  studyLevelId: string;
  intakes: { month: string; deadline: string }[];
  campus: string;
  courseDetails?: JSONContent;
  occupationOutcome: string;
  practicalWork: string;
  courseContent?: JSONContent;
  entryRequirements: string;
  backlogRange: string;
  eslDetails: string;
  ielts: string;
  ieltsMinimum: string;
  toefl: string;
  toeflMinimum: string;
  pte: string;
  pteMinimum: string;
  gre: string;
  gmat: string;
  det: string;
  applicationMode: string;
  extendedVisa: string;
  regionalLocation: string;
  excludedCountries: string[];
  website: string;
  remarks: string;
  currency: string;
  applicationFee: string;
  yearlyTuition: string;
  yearlyNonTuition: string;
  scholarship: string;
  scholarshipDetails: string;
}

export interface InternationalCourseInput {
  id?: string;
  name: string;
  durationMonths: number | null;
  isActive: boolean;
  details: InternationalDetails;
}

export interface InternationalCourseFormData {
  options: CourseOption[];
  course: {
    id: string;
    name: string;
    description: string | null;
    duration: string | null;
    isActive: boolean;
    international: { details: InternationalDetails } | null;
  } | null;
}
