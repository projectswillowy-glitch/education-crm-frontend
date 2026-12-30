"use client";

import { invalidateListCaches } from "@/lib/list-client-cache";
import { getBranches } from "@/server/actions/enquiry-action";
import type { StudentType } from "@/types/data-management";
import { studentLabels, type StudentProfile } from "@/types/admission";
import { useState, useEffect } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAction } from "next-safe-action/hooks";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogTrigger,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import {
  Plus,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  User,
  GraduationCap,
  Eye,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { format } from "date-fns";
import { DateOfBirthPicker } from "./dob-picker";
import { Textarea } from "./ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Progress } from "./ui/progress";
import { EnquirySource } from "@/types/data-management";
import { AdmissionWithRelations, AdmissionGender } from "@/types/admission";
import {
  createAdmission,
  updateAdmission,
} from "@/server/actions/admission-actions";
import { updateEnquiryStatus } from "@/server/actions/enquiry";
import { EnquiryStatus } from "@/types/enquiry";
import { toast } from "sonner";
import { Enquiry } from "@/types/enquiry";
import { authClient } from "@/lib/auth-client";

interface SimpleCourse {
  studentType?: string | null;
  id: string;
  name: string;
  description?: string | null;
  duration?: string | null;
  courseFee?: number | null;
  admissionFee?: number | null;
  semesterFee?: number | null;
}

interface AdmissionFormDialogProps {
  fixedStudentType?: StudentType;
  courses: SimpleCourse[];
  enquirySources: EnquirySource[];
  mode?: "create" | "edit";
  admission?: AdmissionWithRelations;
  enquiryData?: Enquiry;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const profileSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  middleName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  aadhaarNumber: z.string().trim().optional(),
  mobileCountryCode: z.string().trim().optional(),
  whatsappCountryCode: z.string().trim().optional(),
  whatsappNumber: z.string().trim().optional(),
  alternateContact: z.string().trim().optional(),
  country: z.string().trim().optional(),
  state: z.string().trim().optional(),
  city: z.string().trim().optional(),
  fatherName: z.string().trim().optional(),
  motherName: z.string().trim().optional(),
  community: z.string().trim().optional(),
  otherDetails: z.string().trim().optional(),
  interestedStudyLevel: z.string().trim().optional(),
  courseInterest: z.string().trim().optional(),
  otherServices: z.string().trim().optional(),
  currentCourse: z.string().trim().optional(),
  workExperience: z.string().trim().optional(),
  leadSourceDetails: z.string().trim().optional(),
  campaign: z.string().trim().optional(),
  branchId: z.string().min(1, "Please select a branch"),
  studentType: z.string().refine(value => ["Domestic", "International"].includes(value), "Select a student type"),
});

function profileDefaults(name: string, branchId: string, studentType: string, profile?: StudentProfile | null) {
  const values = Object.fromEntries(
    Object.keys(studentLabels).map(key => [key, profile?.[key as keyof typeof studentLabels] ?? ""])
  );
  return {
    ...values,
    firstName: profile?.firstName || name,
    branchId: profile?.branchId || branchId,
    studentType: profile?.studentType || studentType,
  };
}

// Basic form schema matching backend inputs without duplicated complexity
const admissionFormSchema = z.object({
  profile: profileSchema,
  mobileNumber: z.string().min(10, "Valid mobile number is required"),
  email: z.string().email("Please enter a valid email address"),
  gender: z.nativeEnum(AdmissionGender).optional(),
  agentName: z.string().optional(),
  agentCommission: z.number().min(0).optional(),
  dateOfBirth: z.date().optional(),
  address: z.string().min(1, "Address is required"),
  leadSource: z.string().optional().or(z.literal("")),
  createdAt: z.date().optional(),
  lastQualification: z.string().optional(),
  yearOfPassing: z.number().min(1950).max(new Date().getFullYear()).optional(),
  percentageCGPA: z.string().optional(),
  instituteName: z.string().optional(),
  additionalNotes: z.string().optional(),
  courseId: z.string().min(1, "Please select a course"),
});

type AdmissionFormValues = z.infer<typeof admissionFormSchema>;

export function AdmissionFormDialog({
  fixedStudentType,
  courses,
  enquirySources,
  mode = "create",
  admission,
  enquiryData,
  onSuccess,
  trigger,
  open,
  onOpenChange,
}: AdmissionFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [roleMatch, setRoleMatch] = useState(false);

  const isRoleMatch = async () => {
    const { data } = await authClient.getSession();
    const role = data?.user?.role || null;
    const roles = ["admin", "manager", "counsellor"];

    return roles.includes(role?.toLowerCase() || "");
  };

  // determine if current user can see/edit agent fields
  useEffect(() => {
    let mounted = true;
    isRoleMatch().then((res) => {
      if (mounted) setRoleMatch(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Use external open prop if provided, otherwise use internal state
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  // Reset current step when dialog opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  const totalSteps = 4;
  const stepTitles = [
    "Basic Details",
    "Education Details",
    "Course Selection",
    "Review & Confirm",
  ];
  const stepIcons = [User, GraduationCap, GraduationCap, Eye];

  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getBranches({}).then(result => {
      if (!active) return;
      const response = result?.data as { data?: { id: string; name: string }[] };
      setBranches(response?.data ?? []);
      if (!response?.data) toast.error("Could not load branches");
    }).catch(() => toast.error("Could not load branches"));
    return () => { active = false; };
  }, [isOpen]);

  const initialCourse = courses.find(course =>
    course.id === (admission?.courseId || enquiryData?.preferredCourse?.id)
  );

  const defaultStudentType = fixedStudentType || initialCourse?.studentType || "";

  // Form setup with Zod validation
  const form = useForm<AdmissionFormValues>({
    resolver: zodResolver(admissionFormSchema),
    defaultValues: {
      profile: profileDefaults(
        admission?.candidateName || enquiryData?.candidateName || "",
        enquiryData?.branchId || "",
        defaultStudentType,
        admission?.profile
      ),
      mobileNumber: admission?.mobileNumber || enquiryData?.phone || "",
      email: admission?.email || enquiryData?.email || "",
      gender: admission?.gender || undefined,
      dateOfBirth: admission?.dateOfBirth
        ? new Date(admission.dateOfBirth)
        : undefined,
      address: admission?.address || enquiryData?.address || "",
      leadSource:
        admission?.leadSource || enquiryData?.enquirySource?.name || "",
      lastQualification: admission?.lastQualification || "",
      yearOfPassing: admission?.yearOfPassing || new Date().getFullYear(),
      percentageCGPA: admission?.percentageCGPA || "",
      instituteName: admission?.instituteName || "",
      additionalNotes: admission?.additionalNotes || "",
      courseId: initialCourse?.studentType ? initialCourse.id : "",
      createdAt: admission?.createdAt
        ? new Date(admission.createdAt)
        : undefined,
      agentName: admission?.agentName || "",
      agentCommission: admission?.agentCommission || 0,
    },
    mode: "onChange",
  });

  // Use next-safe-action hooks - separate for create and update due to different schemas
  const { execute: executeCreate, isExecuting: isExecutingCreate } = useAction(
    createAdmission,
    {
      onSuccess: async ({ data }) => {
        if (data?.success) {
          toast.success(data.message || "Student added successfully!");

          // Update enquiry status to ENROLLED if this admission was created from an enquiry
          if (enquiryData && enquiryData.id) {
            try {
              const enquiryUpdateResult = await updateEnquiryStatus(
                enquiryData.id,
                EnquiryStatus.ENROLLED
              );
              if (enquiryUpdateResult.success) {
                toast.success("Enquiry status updated to Enrolled");
              } else {
                toast.error("Failed to update enquiry status");
              }
            } catch (error) {
              console.error("Error updating enquiry status:", error);
              toast.error("Failed to update enquiry status");
            }
          }

          setIsOpen(false);
          setCurrentStep(0);
          form.reset();
          invalidateListCaches();
          onSuccess?.();
        } else {
          toast.error(data?.message || "Failed to add student");
        }
      },
      onError: ({ error }) => {
        toast.error(
          error.serverError || "Failed to add student. Please try again."
        );
      },
      onSettled: ({ result }) => {
        if (result?.validationErrors) {
          // Handle validation errors from server action
          Object.entries(result.validationErrors).forEach(([field, errors]) => {
            if (
              errors &&
              typeof errors === "object" &&
              "_errors" in errors &&
              Array.isArray(errors._errors) &&
              errors._errors[0]
            ) {
              form.setError(field as keyof AdmissionFormValues, {
                message: errors._errors[0],
              });
            }
          });
        }
      },
    }
  );

  const { execute: executeUpdate, isExecuting: isExecutingUpdate } = useAction(
    updateAdmission,
    {
      onSuccess: ({ data }) => {
        if (data?.success) {
          toast.success(data.message || "Student updated successfully!");
          setIsOpen(false);
          setCurrentStep(0);
          form.reset();
          invalidateListCaches();
          onSuccess?.();
        } else {
          toast.error(data?.message || "Failed to update student");
        }
      },
      onError: ({ error }) => {
        toast.error(
          error.serverError || "Failed to update student. Please try again."
        );
      },
      onSettled: ({ result }) => {
        if (result?.validationErrors) {
          // Handle validation errors from server action
          Object.entries(result.validationErrors).forEach(([field, errors]) => {
            if (
              errors &&
              typeof errors === "object" &&
              "_errors" in errors &&
              Array.isArray(errors._errors) &&
              errors._errors[0]
            ) {
              form.setError(field as keyof AdmissionFormValues, {
                message: errors._errors[0],
              });
            }
          });
        }
      },
    }
  );

  const isExecuting = mode === "create" ? isExecutingCreate : isExecutingUpdate;

  // Reset form with enquiry data when enquiry data changes
  useEffect(() => {
    if (enquiryData && isOpen) {
      form.reset({
        profile: profileDefaults(enquiryData.candidateName || "", enquiryData.branchId || "", defaultStudentType),
        mobileNumber: enquiryData.phone || "",
        email: enquiryData.email || "",
        gender: undefined,
        dateOfBirth: undefined,
        address: enquiryData.address || "",
        leadSource: enquiryData.enquirySource?.name || "",
        lastQualification: "",
        yearOfPassing: new Date().getFullYear(),
        percentageCGPA: "",
        instituteName: "",
        additionalNotes: enquiryData.notes
          ? `Notes from enquiry: ${enquiryData.notes}`
          : "",
        courseId: initialCourse?.studentType ? initialCourse.id : "",
      });
    }
  }, [enquiryData, isOpen, form, initialCourse, defaultStudentType]);

  // Watch form values for dynamic behavior
  const studentType = form.watch("profile.studentType");
  const matchingCourses = courses.filter(course => studentType && course.studentType === studentType);
  const watchedCourseId = form.watch("courseId");

  // Get selected course details
  const selectedCourse = matchingCourses.find(
    (course) => course.id === watchedCourseId
  );

  // Calculate progress
  const progress = ((currentStep + 1) / totalSteps) * 100;

  // Step validation functions
  const validateStep = async (stepIndex: number): Promise<boolean> => {
    const fieldsToValidate: { [key: number]: FieldPath<AdmissionFormValues>[] } = {
      0: [
        "profile.firstName",
        "profile.branchId",
        "mobileNumber",
        "email",
        "gender",
        "dateOfBirth",
        "address",
        "leadSource",
      ],
      1: [
        "lastQualification",
        "yearOfPassing",
        "percentageCGPA",
        "instituteName",
      ],
      2: ["profile.studentType", "courseId"],
    };

    const fields = fieldsToValidate[stepIndex];
    if (!fields) return true;

    const result = await form.trigger(fields);
    return result;
  };

  // Navigation functions
  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = async (stepIndex: number) => {
    // Allow going back to previous steps
    if (stepIndex < currentStep) {
      setCurrentStep(stepIndex);
      return;
    }

    // For moving forward, validate all previous steps
    let canProceed = true;
    for (let i = currentStep; i < stepIndex; i++) {
      const isStepValid = await validateStep(i);
      if (!isStepValid) {
        canProceed = false;
        break;
      }
    }

    if (canProceed) {
      setCurrentStep(stepIndex);
    }
  };

  const isCommissionValid = () => {
    console.log("called");
    if (!selectedCourse || !roleMatch) return true;
    const commission = form.getValues("agentCommission") || 0;
    if (commission === 0 || !commission) return true;
    const totalFee =
      (selectedCourse?.admissionFee || 0) +
      (selectedCourse?.courseFee || 0) +
      (selectedCourse?.semesterFee || 0);
    return commission <= totalFee;
  };

  // Form submission - simple payload without complications
  const onSubmit = async (data: AdmissionFormValues) => {
    if (!isCommissionValid()) {
      toast.error("Commission should be less than or equal to total fee.");
      return;
    }

    const payload = {
      ...data,
      leadSource: data.leadSource || undefined,
      lastQualification: data.lastQualification || undefined,
      percentageCGPA: data.percentageCGPA || undefined,
      instituteName: data.instituteName || undefined,
      additionalNotes: data.additionalNotes || undefined,
      agentName: roleMatch && data.agentName ? data.agentName : undefined,
      agentCommission:
        roleMatch && data.agentCommission !== undefined
          ? data.agentCommission
          : undefined,
      ...(mode === "create"
        ? { enquiryId: enquiryData?.id || undefined }
        : { id: admission?.id }),
    };

    if (mode === "create") {
      executeCreate(payload);
    } else {
      if (!admission?.id) {
        toast.error("No admission ID found for update");
        return;
      }
      executeUpdate(payload);
    }
  };

  // Reset form when dialog closes
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !isExecuting) {
      setCurrentStep(0);
      form.reset();
    }
    setIsOpen(newOpen);
  };

  function renderStudentFields(keys: (keyof typeof studentLabels)[]) {
    return keys.map(key => (
      <FormField
        key={key}
        control={form.control}
        name={`profile.${key}` as const}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{studentLabels[key]}{key === "firstName" && " *"}</FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                type={key.includes("CountryCode") || key === "whatsappNumber" || key === "alternateContact" ? "tel" : "text"}
                placeholder={key.includes("CountryCode") ? "+91" : undefined}
                inputMode={key === "aadhaarNumber" ? "numeric" : undefined}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    ));
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger !== null && (
        <DialogTrigger asChild>
          {trigger || (
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              {mode === "edit" ? "Edit Student" : "Add Student"}
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-screen-sm max-h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold">
            {mode === "edit" ? "Edit Student" : "Add Student"}
            {enquiryData && (
              <span className="text-lg font-normal text-blue-600 ml-2">
                (from enquiry)
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            {enquiryData
              ? `Creating a student record for ${enquiryData.candidateName} from enquiry. Some fields have been pre-filled.`
              : `Fill in the details to ${
                  mode === "edit" ? "update the" : "create a new"
                } student record.`}
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="px-1 pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Step {currentStep + 1} of {totalSteps}
            </span>
            <span className="text-sm font-medium">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Navigation */}
        <div className="flex items-center justify-between mb-6 px-1">
          {stepTitles.map((title, index) => {
            const StepIcon = stepIcons[index];
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;

            return (
              <button
                key={index}
                onClick={() => handleStepClick(index)}
                className="flex flex-col items-center space-y-2 transition-all duration-200 cursor-pointer focus:outline-none"
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
                    isCompleted && "bg-green-500 text-white",
                    isCurrent &&
                      !isCompleted &&
                      "bg-primary text-primary-foreground",
                    !isCurrent &&
                      !isCompleted &&
                      "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium transition-colors duration-200 hidden sm:block",
                    isCurrent && "text-primary",
                    isCompleted && "text-green-600"
                  )}
                >
                  {title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Step 1: Basic Details */}
              {currentStep === 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Basic Details
                    </CardTitle>
                    <CardDescription>
                      Please provide the candidate&apos;s basic information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="createdAt"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Chose Date</FormLabel>
                          <FormControl>
                            <DateOfBirthPicker
                              value={field.value}
                              onChange={field.onChange}
                              disabled={(date) => date < new Date("1900-01-01")}
                              captionLayout="dropdown"
                              startMonth={new Date(1940, 0, 1)}
                              className={cn(
                                "w-full",
                                !field.value && "text-muted-foreground"
                              )}
                              autoFocus
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {renderStudentFields(["firstName", "middleName", "lastName", "aadhaarNumber", "mobileCountryCode"])}
                      <FormField
                        control={form.control}
                        name="mobileNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Mobile Number *
                              {enquiryData?.phone && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  From enquiry
                                </Badge>
                              )}
                            </FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Email Address *
                              {enquiryData?.email && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  From enquiry
                                </Badge>
                              )}
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gender</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value={AdmissionGender.MALE}>
                                  Male
                                </SelectItem>
                                <SelectItem value={AdmissionGender.FEMALE}>
                                  Female
                                </SelectItem>
                                <SelectItem value={AdmissionGender.OTHER}>
                                  Other
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="dateOfBirth"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Date of Birth</FormLabel>
                            <FormControl>
                              <DateOfBirthPicker
                                value={field.value}
                                onChange={field.onChange}
                                disabled={(date) =>
                                  date > new Date() ||
                                  date < new Date("1900-01-01")
                                }
                                captionLayout="dropdown"
                                startMonth={new Date(1940, 0, 1)}
                                endMonth={new Date()}
                                className={cn(
                                  "w-full",
                                  !field.value && "text-muted-foreground"
                                )}
                                autoFocus
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="leadSource"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Lead Source
                              {enquiryData?.enquirySource?.name && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  From enquiry
                                </Badge>
                              )}
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {enquirySources.map((source) => (
                                  <SelectItem
                                    key={source.id}
                                    value={source.name}
                                  >
                                    {source.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {renderStudentFields(["whatsappCountryCode", "whatsappNumber", "alternateContact", "country", "state", "city", "fatherName", "motherName", "community", "otherDetails"])}
                      <FormField
                        control={form.control}
                        name="profile.branchId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Branch *</FormLabel>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger className="w-full"><SelectValue placeholder="Select branch" /></SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {branches.map(branch => (
                                  <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Address *
                            {enquiryData?.address && (
                              <Badge
                                variant="secondary"
                                className="ml-2 text-xs"
                              >
                                From enquiry
                              </Badge>
                            )}
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              className="resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Education Details */}
              {currentStep === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      Education Details
                    </CardTitle>
                    <CardDescription>
                      Please provide educational background information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="lastQualification"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Qualification</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="yearOfPassing"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Year of Passing</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1950"
                                max={new Date().getFullYear()}
                                value={field.value ?? ""}
                                onChange={({ target }) => {
                                  if (target.value === "") {
                                    field.onChange(undefined);
                                  } else {
                                    const parsed = parseInt(target.value, 10);
                                    field.onChange(Number.isNaN(parsed) ? undefined : parsed);
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="percentageCGPA"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Percentage/CGPA</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="instituteName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Institute/College Name</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {renderStudentFields(["interestedStudyLevel", "courseInterest", "otherServices", "currentCourse", "workExperience", "leadSourceDetails", "campaign"])}
                    </div>
                    <FormField
                      control={form.control}
                      name="additionalNotes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Additional Notes (Optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              className="min-h-20"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Course Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Course Details
                      </CardTitle>
                      <CardDescription>
                        Select the course for admission
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="profile.studentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Student Type *</FormLabel>
                            <Select disabled={!!fixedStudentType} value={field.value} onValueChange={value => {
                              if (value !== field.value) form.setValue("courseId", "", { shouldDirty: true });
                              field.onChange(value);
                            }}>
                              <FormControl>
                                <SelectTrigger className="w-full"><SelectValue placeholder="Select student type" /></SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Domestic">Domestic</SelectItem>
                                <SelectItem value="International">International</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="courseId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Select Course *
                              {enquiryData?.preferredCourse?.id === watchedCourseId && (
                                <Badge
                                  variant="secondary"
                                  className="ml-2 text-xs"
                                >
                                  From enquiry
                                </Badge>
                              )}
                            </FormLabel>
                            <Select
                              disabled={!studentType || matchingCourses.length === 0}
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select a course" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {matchingCourses.map((course) => (
                                  <SelectItem key={course.id} value={course.id}>
                                    {course.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {studentType && !matchingCourses.length && (
                        <p className="text-sm text-muted-foreground">No active courses for this student type.</p>
                      )}
                      {selectedCourse && (
                        <div className="bg-muted p-4 rounded-lg">
                          <div className="font-semibold text-base mb-1">
                            {selectedCourse.name}
                          </div>
                          <div className="text-sm text-muted-foreground mb-3">
                            {selectedCourse.description || "No description available"}
                          </div>

                          {selectedCourse.courseFee !== null &&
                          selectedCourse.admissionFee !== null &&
                          selectedCourse.semesterFee !== null ? (
                            <div className="text-sm">
                              <div className="grid grid-cols-2 gap-2 mb-1">
                                <div className="text-muted-foreground">Admission Fee</div>
                                <div className="text-right">{formatCurrency(selectedCourse.admissionFee || 0)}</div>
                                <div className="text-muted-foreground">Course Fee</div>
                                <div className="text-right">{formatCurrency(selectedCourse.courseFee || 0)}</div>
                                <div className="text-muted-foreground">Semester Fee</div>
                                <div className="text-right">{formatCurrency(selectedCourse.semesterFee || 0)}</div>
                              </div>

                              <div className="border-t pt-2 mt-2 grid grid-cols-2 gap-2 font-semibold text-sm">
                                <div>Total</div>
                                <div className="text-right">
                                  {formatCurrency(
                                    (selectedCourse.admissionFee || 0) +
                                      (selectedCourse.courseFee || 0) +
                                      (selectedCourse.semesterFee || 0)
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground">
                              No fee details available
                            </div>
                          )}
                        </div>
                      )}

                      {/* Agent fields shown only to permitted roles */}
                      {roleMatch && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="agentName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Agent Name (optional)</FormLabel>
                                <FormControl>
                                  <Input {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="agentCommission"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  Agent Discount (optional)
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="text"
                                    value={field.value ?? ""}
                                    onChange={({ target }) => {
                                      if (target.value === "") {
                                        field.onChange(undefined);
                                      } else {
                                        const parsed = Number(target.value);
                                        field.onChange(Number.isNaN(parsed) ? undefined : parsed);
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}

                      {/* Inline commission error shown in Course Details when commission exceeds total fee */}
                      {roleMatch && selectedCourse && !isCommissionValid() && (
                        <div className="text-sm text-red-600 mt-2">
                          Commission exceeds total fee for selected course
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Step 4: Review & Confirm */}
              {currentStep === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Review & Confirm
                    </CardTitle>
                    <CardDescription>
                      Please review all information before submitting
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Basic Details Review */}
                    <div>
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Basic Details
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Name:</span>{" "}
                          {[form.getValues("profile.firstName"), form.getValues("profile.middleName"), form.getValues("profile.lastName")].filter(Boolean).join(" ")}
                        </div>
                        <div>
                          <span className="font-medium">Mobile:</span>{" "}
                          {form.getValues("mobileNumber") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Email:</span>{" "}
                          {form.getValues("email") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Gender:</span>{" "}
                          {form.getValues("gender") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Date of Birth:</span>{" "}
                          {form.getValues("dateOfBirth")
                            ? format(
                                form.getValues("dateOfBirth") as Date,
                                "PPP"
                              )
                            : "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Lead Source:</span>{" "}
                          {form.getValues("leadSource") || "N/A"}
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-medium">Address:</span>{" "}
                          {form.getValues("address") || "N/A"}
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {Object.entries(studentLabels).map(([key, label]) => {
                        const value = form.getValues("profile")[key as keyof typeof studentLabels];
                        if (!value) return null;
                        return (
                          <div key={key}>
                            <span className="font-medium">{label}: </span>
                            {key === "branchId" ? branches.find(branch => branch.id === value)?.name : value}
                          </div>
                        );
                      })}
                    </div>

                    {/* Education Details Review */}
                    <div>
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Education Details
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">
                            Last Qualification:
                          </span>{" "}
                          {form.getValues("lastQualification") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Year of Passing:</span>{" "}
                          {form.getValues("yearOfPassing") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Percentage/CGPA:</span>{" "}
                          {form.getValues("percentageCGPA") || "N/A"}
                        </div>
                        <div>
                          <span className="font-medium">Institute:</span>{" "}
                          {form.getValues("instituteName") || "N/A"}
                        </div>
                        {form.getValues("additionalNotes") && (
                          <div className="md:col-span-2">
                            <span className="font-medium">
                              Additional Notes:
                            </span>{" "}
                            {form.getValues("additionalNotes")}
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Course Details Review */}
                    <div>
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Course Details
                      </h4>
                      <div className="space-y-4">
                        {selectedCourse && (
                          <div className="bg-muted p-4 rounded-lg">
                            <div className="font-semibold text-lg mb-2">
                              {selectedCourse.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {selectedCourse.description ||
                                "No description available"}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {selectedCourse.courseFee !== null &&
                              selectedCourse.admissionFee !== null &&
                              selectedCourse.semesterFee !== null ? (
                                <>
                                  Admission Fee: {selectedCourse.admissionFee},
                                  Course Fee: {selectedCourse.courseFee},
                                  Semester Fee: {selectedCourse.semesterFee}
                                </>
                              ) : (
                                "No fee details available"
                              )}
                            </div>
                            {/* total fee with deducted commission if any */}
                            <div className="text-sm text-muted-foreground">
                              {selectedCourse.admissionFee &&
                              selectedCourse.courseFee &&
                              selectedCourse.semesterFee ? (
                                <>
                                  Total Fee:{" "}
                                  {(
                                    selectedCourse?.admissionFee +
                                    selectedCourse?.courseFee +
                                    selectedCourse?.semesterFee -
                                    (form.getValues("agentCommission") || 0)
                                  ).toFixed(2)}
                                </>
                              ) : (
                                "No total fee available"
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Fees Breakdown Review */}
                    <div>
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Fees Summary
                      </h4>
                      <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
                        {(() => {
                          // Safely read numeric fee fields from selectedCourse
                          const s = selectedCourse as SimpleCourse;
                          const admissionFee =
                            Number(s?.admissionFee ?? 0) || 0;
                          const courseFee = Number(s?.courseFee ?? 0) || 0;
                          const semesterFee = Number(s?.semesterFee ?? 0) || 0;
                          const totalBeforeCommission =
                            admissionFee + courseFee + semesterFee;
                          const agentCommission =
                            Number(form.getValues("agentCommission") ?? 0) || 0;
                          const agentName = form.getValues("agentName") || "";
                          const totalAfterCommission = Math.max(
                            0,
                            totalBeforeCommission - agentCommission
                          );

                          const fmt = (v: number) =>
                            v.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            });

                          return (
                            <>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">
                                  Admission Fee
                                </div>
                                <div className="text-right">
                                  {fmt(admissionFee)}
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">
                                  Course Fee
                                </div>
                                <div className="text-right">
                                  {fmt(courseFee)}
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">
                                  Semester Fee
                                </div>
                                <div className="text-right">
                                  {fmt(semesterFee)}
                                </div>
                              </div>

                              <div className="border-t pt-2 mt-2 grid grid-cols-2 gap-2 font-semibold">
                                <div>Total</div>
                                <div className="text-right">
                                  {fmt(totalBeforeCommission)}
                                </div>
                              </div>

                              {agentCommission > 0 && (
                                <>
                                  <div className="grid grid-cols-2 gap-2 text-sm text-rose-600">
                                    <div>
                                      Agent Commission
                                      {agentName ? ` — ${agentName}` : ""}
                                    </div>
                                    <div className="text-right">
                                      -{fmt(agentCommission)}
                                    </div>
                                  </div>

                                  <div className="border-t pt-2 mt-2 grid grid-cols-2 gap-2 font-semibold">
                                    <div>Payable after commission</div>
                                    <div className="text-right">
                                      {fmt(totalAfterCommission)}
                                    </div>
                                  </div>
                                  {/* error message if commission exceeds total fee */}
                                  {!isCommissionValid() && (
                                  <div className="text-red-500">
                                    Commission exceeds total fee
                                  </div>
                                  )} 
                                </>
                              )}

                              {agentCommission === 0 && (
                                <div className="text-sm text-muted-foreground">
                                  No agent commission applied
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </form>
          </Form>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0 || isExecuting}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isExecuting}
            >
              Cancel
            </Button>

            {currentStep < totalSteps - 1 ? (
              <Button type="button" onClick={handleNext} className="gap-2">
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                onClick={form.handleSubmit(onSubmit)}
                disabled={isExecuting}
                className="gap-2"
              >
                {isExecuting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    {mode === "edit" ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    {mode === "edit" ? "Update Student" : "Add Student"}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
