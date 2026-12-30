"use client";

import { StudentListSkeleton } from "./student-list-skeleton";
import Link from "next/link";
import { RecordLink } from "@/components/ui/record-link";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useListPageCache } from "@/hooks/use-list-page-cache";
import { ListCacheNotice } from "@/components/list-cache-notice";
import { useEnquiryPageCounts } from "@/components/enquiry/enquiry-page-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  GraduationCap,
  RotateCw,
  BookOpen,
  UserCheck,
} from "lucide-react";
import {
  getAdmissionById,
  deleteAdmission,
} from "@/server/actions/admission-actions";
import { getEnquiry } from "@/server/actions/enquiry";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { AdmissionWithRelations, AdmissionStatus } from "@/types/admission";
import { useDebounce } from "@/hooks/use-debounce";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { PageContainer, PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";

const AdmissionFormDialog = dynamic(
  () => import("@/components/admission-form-dialog").then((mod) => mod.AdmissionFormDialog),
  { ssr: false }
);

import { EnquirySource } from "@/types/data-management";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Enquiry } from "@/types/enquiry";
import type { StudentType } from "@/types/data-management";

interface SimpleCourse {
  studentType?: StudentType | null;
  id: string;
  name: string;
  description?: string | null;
  duration?: string | null;
}

interface AdmissionListResponse {
  admissions: AdmissionWithRelations[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface StudentListProps {
  initial?: { scope: string; data: import("@/types/list-page-cache").ListData["students"] };
  title: string;
  description: string;
  studentType?: StudentType;
}

export function StudentList({ title, description, studentType, initial }: StudentListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const enquiryId = searchParams.get("enquiryId");

  // Get current user session for role-based access control
  const { user } = useEnquiryPageCounts();

  // Check if current user is admin
  const isAdmin = user.role === "admin";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState<AdmissionStatus | "ALL">(
    "ALL"
  );
  const [courseFilter, setCourseFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const list = useListPageCache("students", {
    page: currentPage, limit: pageSize, studentType,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    courseId: courseFilter === "ALL" ? undefined : courseFilter,
  }, currentPage === 1 && pageSize === 10 && !debouncedSearch.trim() && statusFilter === "ALL" && courseFilter === "ALL" ? initial : undefined);
  const admissions = list.data?.data?.admissions || [];
  const available = list.data?.courses?.data || [];
  const courses: SimpleCourse[] = studentType ? available.filter(course => course.studentType === studentType) : available;
  const enquirySources = list.data?.sources?.data || [];
  const result = list.data?.data;
  const pagination = result ? { page: result.currentPage, limit: pageSize, total: result.totalCount, pages: result.totalPages } : null;
  const isLoading = list.isLoading;

  // Reset page to 1 when filters or debounced search change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, courseFilter, pageSize]);

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] =
    useState<AdmissionWithRelations | null>(null);

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [admissionToDelete, setAdmissionToDelete] =
    useState<AdmissionWithRelations | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Enquiry pre-fill state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [enquiryData, setEnquiryData] = useState<Enquiry | null>(null);
  const [isLoadingEnquiry, setIsLoadingEnquiry] = useState(false);

  // Fetch enquiry data when enquiryId is present
  useEffect(() => {
    const fetchEnquiryData = async () => {
      if (!enquiryId) return;

      setIsLoadingEnquiry(true);
      try {
        const result = await getEnquiry(enquiryId);
        if (result.success) {
          setEnquiryData(result.data as Enquiry);
          setCreateDialogOpen(true);
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("enquiryId");
          router.replace(newUrl.pathname, { scroll: false });
        } else {
          toast.error(result.message || "Failed to fetch enquiry data");
        }
      } catch (error) {
        console.error("Error fetching enquiry:", error);
        toast.error("Failed to fetch enquiry data");
      } finally {
        setIsLoadingEnquiry(false);
      }
    };

    fetchEnquiryData();
  }, [enquiryId, router]);

  const refreshAdmissions = list.invalidate;

  const handleEditAdmission = async (admission: AdmissionWithRelations) => {
    if (!isAdmin) {
      toast.error("Access denied. Only administrators can edit admissions.");
      return;
    }
    const result = await getAdmissionById({ id: admission.id });
    if (!result.data?.success || !result.data.data) {
      toast.error("Could not load student details");
      return;
    }
    setSelectedAdmission(result.data.data);
    setEditDialogOpen(true);
  };

  const handleDeleteAdmission = (admission: AdmissionWithRelations) => {
    if (!isAdmin) {
      toast.error("Access denied. Only administrators can delete admissions.");
      return;
    }
    setAdmissionToDelete(admission);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!admissionToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteAdmission({ id: admissionToDelete.id });

      if (result.data?.success) {
        toast.success(result.data.message || "Student deleted successfully");
        refreshAdmissions();
        setDeleteDialogOpen(false);
        setAdmissionToDelete(null);
      } else {
        toast.error(result.serverError || "Failed to delete student");
      }
    } catch (error) {
      console.error("Error deleting admission:", error);
      toast.error("Failed to delete student");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCourseFilter("ALL");
    setCurrentPage(1);
  };

  const handleCreateSuccess = () => {
    refreshAdmissions();
    setCreateDialogOpen(false);
    if (enquiryData) {
      toast.success(
        `Student record created successfully for ${enquiryData.candidateName}! Enquiry status updated to Enrolled.`
      );
    }
    setEnquiryData(null);
  };

  return (
    <PageContainer>
      <PageHeader
        title={title}
        description={description}
        actions={
          <div className="flex items-center gap-2">
            <Button
              onClick={refreshAdmissions}
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-xs font-medium"
            >
              <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <AdmissionFormDialog
              fixedStudentType={studentType}
              courses={courses}
              enquirySources={enquirySources}
              onSuccess={refreshAdmissions}
            />
          </div>
        }
      />

      <ListCacheNotice error={list.error} hasData={!!list.data} refreshing={list.refreshing} onRetry={list.refresh} />

      {/* Enquiry Banner if prefilled */}
      {enquiryData && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-primary">
          <UserCheck className="h-4 w-4 shrink-0" />
          <span>
            Converting candidate enquiry: <strong>{enquiryData.candidateName}</strong> ({enquiryData.phone}) into a student profile.
          </span>
        </div>
      )}

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search by candidate name, mobile number, or admission no"
            className="pl-9 h-9 text-xs bg-background"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2">
          <Select
            value={courseFilter}
            onValueChange={(value) => {
              setCourseFilter(value);
              handleFilterChange();
            }}
          >
            <SelectTrigger className="w-full sm:w-[170px] h-9 text-xs" aria-label="Courses">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(value: AdmissionStatus | "ALL") => {
              setStatusFilter(value);
              handleFilterChange();
            }}
          >
            <SelectTrigger className="w-full sm:w-[150px] h-9 text-xs" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              {studentType && <SelectItem value="COMPLETED">Completed</SelectItem>}
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          {(search || statusFilter !== "ALL" || courseFilter !== "ALL") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Admissions Table */}
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 bg-card px-5 py-4">
          <CardTitle className="text-base font-semibold tracking-tight text-foreground">
            {studentType ? title : "Student Records"} {pagination?.total ? `(${pagination.total})` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0" aria-busy={list.refreshing}>
          {isLoading && admissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <StudentListSkeleton />
              <p className="text-xs font-medium text-muted-foreground">Loading admissions...</p>
            </div>
          ) : admissions.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No students found"
              description="Add a student or adjust your filter query."
              action={
                <AdmissionFormDialog
                  fixedStudentType={studentType}
                  courses={courses}
                  enquirySources={enquirySources}
                  onSuccess={refreshAdmissions}
                />
              }
            />
          ) : (
            <div className="relative overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">Admission No.</TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead className="w-[120px]">Status</TableHead>
                    <TableHead className="w-[130px]">Enrolled Date</TableHead>
                    <TableHead className="w-[60px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admissions.map((admission) => (
                    <TableRow
                      key={admission.id}
                      className="relative hover:bg-muted/40 transition-colors"
                    >
                      <TableCell className="font-mono text-xs font-semibold text-primary">
                        <RecordLink href={`/admissions/${admission.id}`} aria-label={`View ${admission.candidateName}`}>
                          {admission.admissionNumber}
                        </RecordLink>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-xs text-foreground">
                            {admission.candidateName}
                          </span>
                          {admission.email && (
                            <span className="text-[11px] text-muted-foreground">
                              {admission.email}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {admission.mobileNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="text-xs font-medium text-foreground">
                            {admission.course.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={admission.status || "CONFIRMED"} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(admission.createdAt)}
                      </TableCell>
                      <TableCell className="relative z-20 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              asChild
                              className="text-xs"
                            >
                              <Link href={`/admissions/${admission.id}`} prefetch={false}>
                                <Eye className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                View Profile
                              </Link>
                            </DropdownMenuItem>
                            {isAdmin && (
                              <DropdownMenuItem
                                onClick={() => handleEditAdmission(admission)}
                                className="text-xs"
                              >
                                <Edit className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                Edit Student
                              </DropdownMenuItem>
                            )}
                            {isAdmin && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteAdmission(admission)}
                                  className="text-xs text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                                >
                                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                                  Delete Student
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && (
                <div className="p-3 border-t border-border/60 bg-muted/10">
                  <DataTablePagination
                    currentPage={pagination.page}
                    totalPages={pagination.pages || 1}
                    pageSize={pageSize}
                    totalRecords={pagination.total}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog for Enquiry Pre-fill */}
      {enquiryData && (
        <AdmissionFormDialog
          mode="create"
          courses={courses}
          enquirySources={enquirySources}
          enquiryData={enquiryData}
          open={createDialogOpen}
          onOpenChange={(open) => {
            setCreateDialogOpen(open);
            if (!open) {
              setEnquiryData(null);
            }
          }}
          onSuccess={handleCreateSuccess}
          trigger={null}
        />
      )}

      {/* Edit Dialog */}
      {selectedAdmission && (
        <AdmissionFormDialog
          mode="edit"
          admission={selectedAdmission}
          courses={courses}
          enquirySources={enquirySources}
          open={editDialogOpen}
          onOpenChange={(open) => {
            setEditDialogOpen(open);
            if (!open) {
              setSelectedAdmission(null);
            }
          }}
          onSuccess={() => {
            refreshAdmissions();
            setEditDialogOpen(false);
            setSelectedAdmission(null);
          }}
          trigger={null}
        />
      )}

      {/* Delete Dialog */}
      {deleteDialogOpen && admissionToDelete && (
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete Student Record?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                student record for{" "}
                <span className="font-semibold text-foreground">
                  {admissionToDelete.candidateName}
                </span>
                .
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting} className="text-xs">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="bg-rose-600 hover:bg-rose-700 focus:ring-rose-600 text-xs text-white"
              >
                {isDeleting ? (
                  <>
                    <div className="mr-2 h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Deleting...
                  </>
                ) : (
                  "Delete Student"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </PageContainer>
  );
}
