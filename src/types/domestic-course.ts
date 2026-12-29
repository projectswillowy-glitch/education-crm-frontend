import type { JSONContent } from "@tiptap/react";

export const domesticLabels = { college: "College", studyLevel: "Study Level", degree: "Degree" } as const;
export type DomesticKind = keyof typeof domesticLabels;
export type DomesticOption = { id: string; name: string; kind: DomesticKind };
export const extraFees = {
  applicationFee: "Application Fee",
  hostelApplicationFee: "Hostel Application Fee",
  hostelFee: "Hostel Fee",
  cautionDeposit: "Caution Deposit",
  booksAndUniform: "Books and Uniform",
  otherFee: "Other Fee",
} as const;
export type DomesticDetails = Record<DomesticKind | keyof typeof extraFees, string> & {
  seats?: number | null;
  courseDetails?: JSONContent;
};
export interface DomesticInput {
  id?: string;
  name: string;
  durationMonths: number | null;
  isActive: boolean;
  admissionFee: string;
  courseFee: string;
  semesterFee: string | null;
  details: DomesticDetails;
}

export interface DomesticRecord {
  id: string;
  name: string;
  description: string | null;
  duration: string | null;
  isActive: boolean;
  admissionFee: string | null;
  courseFee: string | null;
  semesterFee: string | null;
  domestic: { details: DomesticDetails } | null;
}
