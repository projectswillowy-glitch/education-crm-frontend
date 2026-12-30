"use client";

import { InternationalCourseOptions } from "@/components/international-course/option-manager";
import { DomesticCourseOptions } from "@/components/domestic-course/option-manager";
import { CourseOptionsSection } from "@/components/course-options-section";
import { CreateCourseForm, courseSchema, type CourseForm } from "@/components/add-course-dialog";
import { publishSidebarCounts } from '@/lib/sidebar-counts-events';
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Database,
  MapPin,
  BookOpen,
  Package,
  Search,
  Wrench,
} from "lucide-react";
import {
  getDataManagementPage,
  getAllRoles,
  getAllCourses,
  getAllBranches,
  getAllEnquirySources,
  createRole,
  updateRole,
  deleteRole,
  updateCourse,
  deleteCourse,
  createBranch,
  updateBranch,
  deleteBranch,
  createEnquirySource,
  updateEnquirySource,
  deleteEnquirySource,
  getAllServices,
  createService,
  updateService,
  deleteService,
  getAllRequiredServices,
  updateRequiredService,
  createRequiredService,
  deleteRequiredService,
} from "@/server/actions/data-management";
import {
  Role,
  Course,
  Branch,
  EnquirySource,
  Service,
  RequiredService,
} from "@/types/data-management";

// Validation schemas
const roleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});



const branchSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
});

const sourceSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

const serviceSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(1, "Price is required"),
});

const requiredServiceSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

type RoleForm = z.infer<typeof roleSchema>;
type BranchForm = z.infer<typeof branchSchema>;
type SourceForm = z.infer<typeof sourceSchema>;
type RequiredServiceForm = z.infer<typeof requiredServiceSchema>;
type ServiceForm = z.infer<typeof serviceSchema>;

type EditingItem = Role | Course | Branch | EnquirySource | Service | RequiredService;

export default function DataManagementPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [requiredServices, setRequiredServices] = useState<RequiredService[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sources, setSources] = useState<EnquirySource[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [activeTab, setActiveTab] = useState("roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<EditingItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Forms
  const roleForm = useForm<RoleForm>({ resolver: zodResolver(roleSchema) });
  const courseForm = useForm<CourseForm>({
    resolver: zodResolver(courseSchema),
  });
  const branchForm = useForm<BranchForm>({
    resolver: zodResolver(branchSchema),
  });
  const sourceForm = useForm<SourceForm>({
    resolver: zodResolver(sourceSchema),
  });
  const serviceForm = useForm<ServiceForm>({
    resolver: zodResolver(serviceSchema),
  });

  const requiredServiceForm = useForm<RequiredServiceForm>({
    resolver: zodResolver(requiredServiceSchema),
  });

  useEffect(() => {
    if (activeTab === "international-options" || activeTab === "domestic-options") return;
    const timer = setTimeout(() => { void loadData(); }, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [activeTab, page, searchQuery]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const result = await getDataManagementPage(activeTab, page, searchQuery);
      publishSidebarCounts(result.sidebarCounts);
      if (!result.success) throw new Error(result.message);
      setTotal(result.total);
      switch (activeTab) {
        case "roles": setRoles(result.data as Role[]); break;
        case "courses": setCourses(result.data as Course[]); break;
        case "required-services": setRequiredServices(result.data as RequiredService[]); break;
        case "branches": setBranches(result.data as Branch[]); break;
        case "sources": setSources(result.data as EnquirySource[]); break;
        case "services": setServices(result.data as Service[]); break;
      }
    } catch {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  // Role handlers
  const handleCreateRole = async (data: RoleForm) => {
    const result = await createRole(data);
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      roleForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleUpdateRole = async (data: RoleForm) => {
    if (!editingItem) return;
    const result = await updateRole({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      roleForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteRole = async (id: string) => {
    const result = await deleteRole({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  // Course handlers
  const handleUpdateCourse = async (data: CourseForm) => {
    if (!editingItem) return;
    const result = await updateCourse({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      courseForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleCreateRequiredService = async (data: RequiredServiceForm) => {
    const result = await createRequiredService(data);
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      requiredServiceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleUpdateRequiredService = async (data: RequiredServiceForm) => {
    if (!editingItem) return;
    const result = await updateRequiredService({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      requiredServiceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteRequiredService = async (id: string) => {
    const result = await deleteRequiredService({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    const result = await deleteCourse({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  // Branch handlers
  const handleCreateBranch = async (data: BranchForm) => {
    const result = await createBranch(data);
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      branchForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleUpdateBranch = async (data: BranchForm) => {
    if (!editingItem) return;
    const result = await updateBranch({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      branchForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteBranch = async (id: string) => {
    const result = await deleteBranch({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  // Source handlers
  const handleCreateSource = async (data: SourceForm) => {
    const result = await createEnquirySource(data);
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      sourceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleUpdateSource = async (data: SourceForm) => {
    if (!editingItem) return;
    const result = await updateEnquirySource({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      sourceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteSource = async (id: string) => {
    const result = await deleteEnquirySource({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  // Service handlers
  // AlertDialogAction
  const handleCreateService = async (data: ServiceForm) => {
    const result = await createService(data);
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      serviceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };


  const handleUpdateService = async (data: ServiceForm) => {
    if (!editingItem) return;
    const result = await updateService({ ...data, id: editingItem.id });
    if (result.success) {
      toast.success(result.message);
      setDialogOpen(null);
      setEditingItem(null);
      serviceForm.reset();
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const handleDeleteService = async (id: string) => {
    const result = await deleteService({ id });
    if (result.success) {
      toast.success(result.message);
      loadData();
    } else {
      toast.error(result.message);
    }
  };

  const openEditDialog = (type: string, item: EditingItem) => {
    setEditingItem(item);
    setDialogOpen(`edit-${type}`);

    switch (type) {
      case "role":
        roleForm.reset({
          name: item.name,
          description: (item as Role).description || "",
        });
        break;
      case "course":
        courseForm.reset({
          name: item.name,
          description: (item as Course).description || "",
          duration: (item as Course).duration || "",
          studentType: (item as Course).studentType ?? undefined,
          courseFee: (item as Course).courseFee || 0,
          admissionFee: (item as Course).admissionFee || 0,
          semesterFee: (item as Course).semesterFee || 0,
        });
        break;
      case "required-service":
        requiredServiceForm.reset({
          name: item.name,
        });
        break;
      case "branch":
        branchForm.reset({
          name: item.name,
          address: (item as Branch).address || "",
          phone: (item as Branch).phone || "",
          email: (item as Branch).email || "",
        });
        break;
      case "source":
        sourceForm.reset({ name: item.name });
        break;
      case "required-service":
        requiredServiceForm.reset({
          name: item.name,
        });
        break;
      case "service":
        serviceForm.reset({
          name: item.name,
          price: (item as Service).price || 0,
        });
        break;
      default:
        break;
    }
  };

  const renderDataTable = (
    type: string,
    data: unknown[],
    columns: string[]
  ) => {
    const filteredData = data;

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              aria-label="Search records"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="max-w-sm"
            />
          </div>
          <Dialog
            open={dialogOpen === `create-${type}`}
            onOpenChange={(open) =>
              setDialogOpen(open ? `create-${type}` : null)
            }
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Create {type.charAt(0).toUpperCase() + type.slice(1)}
                </DialogTitle>
                <DialogDescription>
                  Add a new {type} to the system.
                </DialogDescription>
              </DialogHeader>
              {renderCreateForm(type)}
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{total} records · Page {page} of {Math.max(1, Math.ceil(total / 10))}</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={page === 1 || isLoading} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button type="button" variant="outline" size="sm" disabled={page * 10 >= total || isLoading} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (type !== "role" ? 2 : 1)}
                    className="text-center py-4"
                  >
                    {isLoading ? "Loading..." : `No ${type}s found`}
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((item) => {
                  const typedItem = item as Record<string, unknown> & {
                    id: string;
                    name: string;
                    isActive?: boolean;
                  };
                  return (
                    <TableRow key={typedItem.id}>
                      {columns.map((column) => (
                        <TableCell key={column}>
                          {(() => {
                            switch (column) {
                              case "Name":
                                return (
                                  <div className="font-medium">
                                    {typedItem.name}
                                  </div>
                                );
                              case "Description":
                                return (
                                  <div className="max-w-xs truncate">
                                    {(typedItem.description as string) || "-"}
                                  </div>
                                );
                              case "Duration":
                                return (typedItem.duration as string) || "-";

                              case "Address":
                                return (
                                  <div className="max-w-xs truncate">
                                    {(typedItem.address as string) || "-"}
                                  </div>
                                );
                              case "Phone":
                                return (typedItem.phone as string) || "-";
                              case "Email":
                                return (typedItem.email as string) || "-";
                              case "Course Fee":
                                return typedItem.courseFee !== null &&
                                  typedItem.courseFee !== undefined
                                  ? `${typedItem.courseFee}`
                                  : "-";
                              case "Admission Fee":
                                return typedItem.admissionFee !== null &&
                                  typedItem.admissionFee !== undefined
                                  ? `${typedItem.admissionFee}`
                                  : "-";
                              case "Semester Fee":
                                return typedItem.semesterFee !== null &&
                                  typedItem.semesterFee !== undefined
                                  ? `${typedItem.semesterFee}`
                                  : "-";
                              case "Price":
                                return typedItem.price !== null &&
                                  typedItem.price !== undefined
                                  ? `${typedItem.price}`
                                  : "-";
                              default:
                                return "-";
                            }
                          })()}
                        </TableCell>
                      ))}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                openEditDialog(
                                  type,
                                  typedItem as unknown as EditingItem
                                )
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onSelect={(e) => e.preventDefault()}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Are you sure?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will
                                    permanently delete the {type}.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      switch (type) {
                                        case "role":
                                          handleDeleteRole(typedItem.id);
                                          break;
                                        case "course":
                                          handleDeleteCourse(typedItem.id);
                                          break;
                                        case "required-service":
                                          handleDeleteRequiredService(
                                            typedItem.id
                                        )
                                        case "branch":
                                          handleDeleteBranch(typedItem.id);
                                          break;
                                        case "source":
                                          handleDeleteSource(typedItem.id);
                                          break;
                                        case "service":
                                          handleDeleteService(typedItem.id);
                                          break;
                                      }
                                    }}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  const renderCreateForm = (type: string) => {
    switch (type) {
      case "role":
        return (
          <form
            onSubmit={roleForm.handleSubmit(handleCreateRole)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="role-name">Name</Label>
              <Input
                id="role-name"
                {...roleForm.register("name")}
              />
              {roleForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {roleForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-description">Description</Label>
              <Textarea
                id="role-description"
                {...roleForm.register("description")}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        );

      case "course":
        return <CreateCourseForm onClose={() => setDialogOpen(null)} onSuccess={loadData} />;

      case "required-service":
        return (
          <form
            onSubmit={requiredServiceForm.handleSubmit(handleCreateRequiredService)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="required-service-name">Name</Label>
              <Input
                id="required-service-name"
                {...requiredServiceForm.register("name")}
              />
              {requiredServiceForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {requiredServiceForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        );

      case "branch":
        return (
          <form
            onSubmit={branchForm.handleSubmit(handleCreateBranch)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="branch-name">Name</Label>
              <Input
                id="branch-name"
                {...branchForm.register("name")}
              />
              {branchForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {branchForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch-address">Address</Label>
              <Textarea
                id="branch-address"
                {...branchForm.register("address")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="branch-phone">Phone</Label>
                <Input
                  id="branch-phone"
                  {...branchForm.register("phone")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch-email">Email</Label>
                <Input
                  id="branch-email"
                  type="email"
                  {...branchForm.register("email")}
                />
                {branchForm.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {branchForm.formState.errors.email.message}
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        );

      case "source":
        return (
          <form
            onSubmit={sourceForm.handleSubmit(handleCreateSource)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="source-name">Name</Label>
              <Input
                id="source-name"
                {...sourceForm.register("name")}
              />
              {sourceForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {sourceForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        );
      case "service":
        return (
          <form
            onSubmit={serviceForm.handleSubmit(handleCreateService)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="service-name">Name</Label>
              <Input
                id="service-name"
                {...serviceForm.register("name")}
              />
              {serviceForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {serviceForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="service-price">Price</Label>
              <Input
                id="service-price"
                type="number"
                step="0.01"
                {...serviceForm.register("price")}
              />
              {serviceForm.formState.errors.price && (
                <p className="text-sm text-destructive">
                  {serviceForm.formState.errors.price.message}
                </p>
              )}
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </div>
          </form>
        );

      default:
        return null;
    }
  };

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[1600px] flex-1 flex-col space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-[34px]">Data Management</h1>
        <p className="text-muted-foreground">
          Manage system master data and course form options.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(tab) => { setActiveTab(tab); setPage(1); setSearchQuery(""); }}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-2 rounded-2xl sm:grid-cols-4 xl:grid-cols-7">
          <TabsTrigger value="roles" className="flex items-center space-x-2">
            <Package className="h-4 w-4" />
            <span>Roles</span>
          </TabsTrigger>
          <TabsTrigger value="international-options">International Options</TabsTrigger>
          <TabsTrigger value="domestic-options">Domestic Options</TabsTrigger>
          <TabsTrigger value="required-services" className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>Required Services</span>
          </TabsTrigger>
          <TabsTrigger value="branches" className="flex items-center space-x-2">
            <MapPin className="h-4 w-4" />
            <span>Branches</span>
          </TabsTrigger>
          <TabsTrigger value="sources" className="flex items-center space-x-2">
            <Database className="h-4 w-4" />
            <span>Sources</span>
          </TabsTrigger>
          <TabsTrigger value="services" className="flex items-center space-x-2">
            <Wrench className="h-4 w-4" />
            <span>Other Services</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>User Roles</CardTitle>
              <CardDescription>
                Manage user roles and permissions. Total: {total}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("role", roles, ["Name", "Description"])}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="international-options"><CourseOptionsSection section="international" /></TabsContent>
        <TabsContent value="domestic-options"><CourseOptionsSection section="domestic" /></TabsContent>

        <TabsContent value="required-services">
          <Card>
            <CardHeader>
              <CardTitle>Required Services</CardTitle>
              <CardDescription>
                Manage available required services and programs. Total: {total}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("required-service", requiredServices, [
                "Name"
              ])}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branches">
          <Card>
            <CardHeader>
              <CardTitle>Branches</CardTitle>
              <CardDescription>
                Manage institute branches and locations. Total:{" "}
                {total}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("branch", branches, [
                "Name",
                "Address",
                "Phone",
                "Email",
              ])}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources">
          <Card>
            <CardHeader>
              <CardTitle>Enquiry Sources</CardTitle>
              <CardDescription>
                Manage enquiry sources like website, referral, advertisement,
                etc. Total: {total}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("source", sources, ["Name"])}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="services">
          <Card>
            <CardHeader>
              <CardTitle>Services</CardTitle>
              <CardDescription>
                Manage additional services and their prices. Total:{" "}
                {total}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderDataTable("service", services, ["Name", "Price"])}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialogs */}
      {editingItem && (
        <>
          <Dialog
            open={dialogOpen === "edit-role"}
            onOpenChange={(open) =>
              !open && (setDialogOpen(null), setEditingItem(null))
            }
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Role</DialogTitle>
                <DialogDescription>Update role information.</DialogDescription>
              </DialogHeader>
              <form
                onSubmit={roleForm.handleSubmit(handleUpdateRole)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="edit-role-name">Name</Label>
                  <Input
                    id="edit-role-name"
                    {...roleForm.register("name")}
                  />
                  {roleForm.formState.errors.name && (
                    <p className="text-sm text-destructive">
                      {roleForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-role-description">Description</Label>
                  <Textarea
                    id="edit-role-description"
                    {...roleForm.register("description")}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => (setDialogOpen(null), setEditingItem(null))}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Update</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

<Dialog
  open={dialogOpen === "edit-required-service"}
  onOpenChange={(open) =>
    !open && (setDialogOpen(null), setEditingItem(null))
  }
>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Required Service</DialogTitle>
      <DialogDescription>
        Update required service information.
      </DialogDescription>
    </DialogHeader>
    <form
      onSubmit={requiredServiceForm.handleSubmit(handleUpdateRequiredService)}
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="edit-required-service-name">Name</Label>
        <Input
          id="edit-required-service-name"
          {...requiredServiceForm.register("name")}
        />
        {requiredServiceForm.formState.errors.name && (
          <p className="text-sm text-destructive">
            {requiredServiceForm.formState.errors.name.message}
          </p>
        )}
      </div>
      <div className="flex justify-end space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => (setDialogOpen(null), setEditingItem(null))}
        >
          Cancel
        </Button>
        <Button type="submit">Update</Button>
      </div>
    </form>
  </DialogContent>
</Dialog>
          <Dialog
            open={dialogOpen === "edit-branch"}
            onOpenChange={(open) =>
              !open && (setDialogOpen(null), setEditingItem(null))
            }
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Branch</DialogTitle>
                <DialogDescription>
                  Update branch information.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={branchForm.handleSubmit(handleUpdateBranch)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="edit-branch-name">Name</Label>
                  <Input
                    id="edit-branch-name"
                    {...branchForm.register("name")}
                  />
                  {branchForm.formState.errors.name && (
                    <p className="text-sm text-destructive">
                      {branchForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-branch-address">Address</Label>
                  <Textarea
                    id="edit-branch-address"
                    {...branchForm.register("address")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-branch-phone">Phone</Label>
                    <Input
                      id="edit-branch-phone"
                      {...branchForm.register("phone")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-branch-email">Email</Label>
                    <Input
                      id="edit-branch-email"
                      type="email"
                      {...branchForm.register("email")}
                    />
                    {branchForm.formState.errors.email && (
                      <p className="text-sm text-destructive">
                        {branchForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => (setDialogOpen(null), setEditingItem(null))}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Update</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={dialogOpen === "edit-source"}
            onOpenChange={(open) =>
              !open && (setDialogOpen(null), setEditingItem(null))
            }
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Source</DialogTitle>
                <DialogDescription>
                  Update source information.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={sourceForm.handleSubmit(handleUpdateSource)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="edit-source-name">Name</Label>
                  <Input
                    id="edit-source-name"
                    {...sourceForm.register("name")}
                  />
                  {sourceForm.formState.errors.name && (
                    <p className="text-sm text-destructive">
                      {sourceForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => (setDialogOpen(null), setEditingItem(null))}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Update</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog
            open={dialogOpen === "edit-service"}
            onOpenChange={(open) =>
              !open && (setDialogOpen(null), setEditingItem(null))
            }
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Service</DialogTitle>
                <DialogDescription>
                  Update service information.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={serviceForm.handleSubmit(handleUpdateService)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="edit-service-name">Name</Label>
                  <Input
                    id="edit-service-name"
                    {...serviceForm.register("name")}
                  />
                  {serviceForm.formState.errors.name && (
                    <p className="text-sm text-destructive">
                      {serviceForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-service-price">Price</Label>
                  <Input
                    id="edit-service-price"
                    type="number"
                    step="0.01"
                    {...serviceForm.register("price")}
                  />
                  {serviceForm.formState.errors.price && (
                    <p className="text-sm text-destructive">
                      {serviceForm.formState.errors.price.message}
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => (setDialogOpen(null), setEditingItem(null))}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Update</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
