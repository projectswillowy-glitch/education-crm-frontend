import { SidebarCountsSync } from '@/components/sidebar-counts-sync';
import { StudentDocuments, type StudentDocumentData } from "./student-documents";
import { studentLabels } from "@/types/admission";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  User,
  FileText,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Building,
  Calendar as CalendarIcon,
  IndianRupee,
  CreditCard,
  AlertCircle,
  Receipt,
  ExternalLink,
} from "lucide-react";
import { getAdmissionPage as getAdmissionById } from "@/server/actions/admission-actions";
import { toast } from "sonner";
import {
  AdmissionWithRelations,
  AdmissionGenderLabels,
} from "@/types/admission";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Clock } from "lucide-react";
import Link from "next/link";

export default async function AdmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  console.log(id);

  const result = await getAdmissionById({ id: id }).catch((error) => {
    toast.error(error.message);
    redirect("/admissions");
  });

  if (!result || !result.data) {
    toast.error("Student not found");
    redirect("/admissions");
  }

  const admission = result.data.data as AdmissionWithRelations & StudentDocumentData;

  if (!admission) {
    return (
      <div className="@container/main mx-auto flex w-full min-w-0 max-w-[1600px] flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">Student Not Found</h3>
            <p className="text-muted-foreground mb-4">
              The student you&apos;re looking for doesn&apos;t exist or has
              been removed.
            </p>
            <Link href="/admissions">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Students
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="@container/main mx-auto flex w-full min-w-0 max-w-[1600px] flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <SidebarCountsSync counts={result.data?.sidebarCounts} />
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admissions">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-[34px]">
              Student Details: {admission.admissionNumber}
            </h1>
            <p className="text-muted-foreground">
              View and manage student information
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
              <CardDescription>
                Candidate&apos;s personal and contact details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Full Name
                  </label>
                  <p className="font-medium">{admission.candidateName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Gender
                  </label>
                  <p className="font-medium">
                    {admission.gender &&
                      AdmissionGenderLabels[admission.gender]}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Mobile Number
                  </label>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{admission.mobileNumber}</p>
                  </div>
                </div>
                {admission.email && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Email
                    </label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{admission.email}</p>
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Date of Birth
                  </label>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">
                      {admission.dateOfBirth &&
                        formatDate(admission.dateOfBirth)}
                    </p>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Address
                </label>
                <div className="flex items-start gap-2 mt-1">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <p className="font-medium">{admission.address}</p>
                </div>
              </div>
              {admission.leadSource && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Lead Source
                  </label>
                  <p className="font-medium">{admission.leadSource}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Education Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Education Details
              </CardTitle>
              <CardDescription>
                Academic background and qualifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Qualification
                  </label>
                  <p className="font-medium">{admission.lastQualification}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Year of Passing
                  </label>
                  <p className="font-medium">{admission.yearOfPassing}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Percentage/CGPA
                  </label>
                  <p className="font-medium">{admission.percentageCGPA}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Institute Name
                  </label>
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{admission.instituteName}</p>
                  </div>
                </div>
              </div>
              {admission.profile && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {Object.entries(studentLabels).map(([key, label]) => {
                    const profile = admission.profile!;
                    const value = key === "branchId" ? profile.branch?.name : profile[key as keyof typeof studentLabels];
                    if (!value) return null;
                    return (
                      <div key={key}>
                        <p className="text-sm text-muted-foreground">{label}</p>
                        <p className="font-medium break-words">{value}</p>
                      </div>
                    );
                  })}
                </div>
              )}
              {admission.additionalNotes && (
                <>
                  <Separator />
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Additional Notes
                    </label>
                    <p className="font-medium mt-1">
                      {admission.additionalNotes}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <StudentDocuments
            admissionId={admission.id}
            documentGroups={admission.documentGroups}
            documents={admission.documents}
          />

          {/* Course Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Course Information
              </CardTitle>
              <CardDescription>
                Enrolled course details and information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Course Name
                  </label>
                  <p className="font-medium text-lg">{admission.course.name}</p>
                </div>
                {admission.course.duration && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Duration
                    </label>
                    <p className="font-medium">{admission.course.duration}</p>
                  </div>
                )}
              </div>
              {admission.course.description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Course Description
                  </label>
                  <p className="font-medium mt-1">
                    {admission.course.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Column */}
        <div className="space-y-6">
         {/* Course Fees & Receipts */}
<Card>
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <FileText className="h-5 w-5" />
      Course Fees & Receipts
    </CardTitle>
    <CardDescription>Payment and receipt details</CardDescription>
  </CardHeader>

  <CardContent className="space-y-4">
    {/* Fee Summary */}
    <div className="grid grid-cols-1 gap-4">
      {/* Balance */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Balance</span>
        </div>
        <Badge
          variant={admission.balance > 0 ? "destructive" : "secondary"}
          className="font-semibold"
        >
          {formatCurrency(admission.balance)}
        </Badge>
      </div>

      {/* Agent Info (Optional) */}
      {admission?.agentName && (
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              Agent Name
            </span>
          </div>
          <Badge variant="outline" className="font-medium">
            {admission.agentName}
          </Badge>
        </div>
      )}

      {admission?.agentCommission != null && (
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              Agent Commission
            </span>
          </div>
          <Badge variant="secondary" className="font-semibold">
            {formatCurrency(admission.agentCommission)}
          </Badge>
        </div>
      )}

      {/* Next Due Date */}
      {admission?.nextDueDate && (
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <span className="text-sm font-medium text-gray-700">Next Due</span>
          </div>
          <Badge variant="outline" className="font-medium">
            {formatDate(admission.nextDueDate)}
          </Badge>
        </div>
      )}
    </div>

    <Separator />

    <Link href={`/admissions/${admission.id}/payments`}>
      <Button className="w-full">
        <IndianRupee className="mr-2 h-4 w-4" />
        View Payment Details
      </Button>
    </Link>
  </CardContent>
</Card>

          {/* Admission Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Student Information
              </CardTitle>
              <CardDescription>Student record details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Student Number
                  </label>
                  <p className="font-medium font-mono text-sm">
                    {admission.admissionNumber}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created Date
                  </label>
                  <p className="font-medium">
                    {formatDate(admission.createdAt)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Created By
                  </label>
                  <p className="font-medium">{admission.createdBy.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Updated
                  </label>
                  <p className="font-medium">
                    {formatDate(admission.updatedAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
