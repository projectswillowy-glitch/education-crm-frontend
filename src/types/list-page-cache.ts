import type { AdmissionStatus, AdmissionWithRelations } from './admission';
import type { Branch, Course, EnquirySource, StudentType } from './data-management';
import type { Enquiry, EnquiryFilters } from './enquiry';
import type { CourseRow } from '@/components/course-list';

type Result<T> = { success: boolean; message?: string; data?: T };
export type ListKind = 'students' | 'enquiries' | 'courses';
export interface ListInputs {
  students: { page: number; limit: number; search?: string; status?: AdmissionStatus; courseId?: string; studentType?: StudentType };
  enquiries: EnquiryFilters;
  courses: { studentType: StudentType; finder: boolean };
}
export interface ListData {
  students: Result<{ admissions: AdmissionWithRelations[]; totalCount: number; currentPage: number; totalPages: number }> & {
    courses: Result<Course[]>; sources: Result<EnquirySource[]>; sidebarCounts: { enquiries: number };
  };
  enquiries: {
    enquiries: Result<Enquiry[]> & { pagination?: { page: number; limit: number; total: number; pages: number; totalPages?: number } };
    branches: Result<Branch[]>; sidebarCounts: { enquiries: number };
  };
  courses: { courses: CourseRow[] | null; sidebarCounts: { enquiries: number } };
}
