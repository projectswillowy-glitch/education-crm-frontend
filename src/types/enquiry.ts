import { User, Course, Branch, EnquirySource, RequiredService } from '@/types/data-management';

export enum EnquiryStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  INTERESTED = 'INTERESTED',
  NOT_INTERESTED = 'NOT_INTERESTED',
  FOLLOW_UP = 'FOLLOW_UP',
  ENROLLED = 'ENROLLED',
  DROPPED = 'DROPPED',
  INVALID = 'INVALID',
}


export interface Enquiry {
  id: string;
  candidateName: string;
  phone: string;
  contact2?: string;
  email?: string;
  address?: string;
  status: EnquiryStatus;
  notes?: string;
  feedback?: string;
  lastContactDate?: Date;

  // Relationships
  branchId?: string;
  branch?: Branch;
  preferredCourseId?: string;
  preferredCourse?: Course;
  enquirySourceId?: string;
  enquirySource?: EnquirySource;
  requiredServiceId?: string;
  requiredService?: RequiredService;
  assignedToUserId?: string;
  assignedTo?: User;
  createdByUserId?: string;
  createdBy?: User;
  assignedByUserId?: string;
  assignedBy?: User;


  createdAt: Date;
  updatedAt: Date;
}



// Input types for forms
export interface CreateEnquiryInput {
  candidateName: string;
  phone: string;
  contact2?: string;
  email?: string;
  address?: string;
  notes?: string;
  branchId?: string;
  preferredCourseId?: string;
  enquirySourceId?: string;
  requiredServiceId?: string;
  assignedToUserId?: string;
  createdByUserId?: string;
}

export interface UpdateEnquiryInput {
  id: string;
  candidateName?: string;
  phone?: string;
  contact2?: string;
  email?: string;
  address?: string;
  status?: EnquiryStatus;
  notes?: string;
  feedback?: string;
  branchId?: string;
  preferredCourseId?: string;
  enquirySourceId?: string;
  requiredServiceId?: string;
}




// Pagination and filter types
export interface EnquiryFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  status?: (EnquiryStatus | 'CONFIRMED')[];
  branchId?: string;
  enquirySourceId?: string;
  assignedToUserId?: string;
  preferredCourseId?: string;
  requiredServiceId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  isAssigned?: boolean;
}



