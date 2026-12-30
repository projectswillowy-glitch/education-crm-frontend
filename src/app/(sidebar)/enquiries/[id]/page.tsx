'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { format, differenceInDays } from 'date-fns';
import {
  ArrowLeft, ArrowUpCircle, Edit2, FileText, GraduationCap, Mail,
  MessageCircle, Phone, UserPlus, UsersRound, Clock3,
} from 'lucide-react';
import { toast } from 'sonner';
import { metricPalette } from '@/lib/metric-palette';
import { dashboardCardClass } from '@/components/dashboard/dashboard-layout';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getEnquiryDetailPage } from '@/server/actions/enquiry';
import { ENQUIRY_STATUS_OPTIONS } from '@/constants/enquiry';
import { EnquiryStatus, type Enquiry } from '@/types/enquiry';
import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
import type { EnquiryActivityData } from './activity-actions';
import { EnquiryActivity } from './enquiry-activity';
import { QuickAction } from './quick-action';

const statusColors = {
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200',
  yellow: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  red: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200',
  green: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-200',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200',
  gray: 'bg-muted text-muted-foreground',
};

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap text-sm font-medium [overflow-wrap:anywhere]">{children || '—'}</dd>
    </div>
  );
}

function ContactNumber({ phone, secondary = false }: { phone: string; secondary?: boolean }) {
  const digits = phone.replace(/\D/g, '');
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Detail label={secondary ? 'Alternate phone' : 'Phone'}>
        <a className="hover:underline" href={`tel:${phone}`}>{phone}</a>
      </Detail>
      {secondary && (
        <div className="flex gap-1">
          <QuickAction label="Call alternate number" href={`tel:${phone}`} icon={Phone} className="size-8" />
          <QuickAction label="WhatsApp alternate number" href={`https://wa.me/${digits.length === 10 ? '91' : ''}${digits}`} external icon={MessageCircle} className="size-8" />
        </div>
      )}
    </div>
  );
}

const EnquiryFormDialog = dynamic(
  () => import('@/components/enquiry/enquiry-form-dialog').then((mod) => mod.EnquiryFormDialog),
  { ssr: false }
);
const AssignEnquiryDialog = dynamic(
  () => import('@/components/enquiry/assign-enquiry-dialog').then((mod) => mod.AssignEnquiryDialog),
  { ssr: false }
);
const StatusUpdateDialog = dynamic(
  () => import('@/components/enquiry/status-update-dialog').then((mod) => mod.StatusUpdateDialog),
  { ssr: false }
);

export default function EnquiryDetailPage() {
  const params = useParams();
  const enquiryId = params.id as string;
  const { user, setCounts } = useEnquiryPageCounts();
  const userRole = user.role?.toLowerCase();
  const canAssign = userRole === 'admin' || userRole === 'manager';

  const [activity, setActivity] = useState<EnquiryActivityData | null>(null);
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

  // Fetch enquiry data
  const fetchEnquiry = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getEnquiryDetailPage(enquiryId);
      if (result.success) {
        setEnquiry(result.data.enquiry);
        setActivity(result.data.activity);
        setCounts(result.data.sidebarCounts);
      } else {
        toast.error(result.message || 'Failed to fetch enquiry');
      }
    } catch {
      toast.error('Failed to fetch enquiry');
    } finally {
      setIsLoading(false);
    }
  }, [enquiryId, setCounts]);

  useEffect(() => {
    if (enquiryId) {
      fetchEnquiry();
    }
  }, [enquiryId, fetchEnquiry]);

  if (!enquiry) {
    return <p className="p-8 text-center text-muted-foreground">{isLoading ? 'Loading enquiry…' : 'Enquiry not found'}</p>;
  }

  const status = ENQUIRY_STATUS_OPTIONS.find(option => option.value === enquiry.status);
  const initials = enquiry.candidateName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const phone = enquiry.phone.replace(/\D/g, '');
  const enrolled = enquiry.status === EnquiryStatus.ENROLLED;
  const tabStyle = 'rounded-none border-0 border-b-[3px] px-3 font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none';

  return (
    <div className="grid w-full min-w-0 gap-3 bg-background p-3 sm:gap-4 sm:p-4 lg:h-[calc(100dvh-var(--header-height))] lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)] lg:p-4">
      <section
        aria-label="Enquiry details"
        tabIndex={0}
        className={cn(dashboardCardClass, '@container gap-0 overflow-hidden p-0 sm:gap-0 sm:p-0 lg:overflow-y-auto lg:overscroll-contain')}
      >
        <div className="grid min-h-full @min-[600px]:grid-cols-[minmax(215px,34%)_minmax(0,1fr)]">
          <div className="min-w-0 border-b @min-[600px]:border-r @min-[600px]:border-b-0">
            <Link href="/enquiries" className="flex h-16 items-center gap-2 border-b px-5 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" /> Back to enquiries
            </Link>
            <div className={cn('flex flex-col items-center px-5 py-7 text-center', metricPalette.peach)}>
              <Avatar className="size-24 ring-4 ring-white/60 dark:ring-white/10 @min-[780px]:size-28">
                <AvatarFallback className="bg-card text-3xl font-semibold tracking-tight text-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <h1 className="mt-5 w-full text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">
                {enquiry.candidateName}
              </h1>
              <span className={`mt-2 rounded-full px-3 py-1 text-xs font-medium ${statusColors[status?.color ?? 'gray']}`}>
                {status?.label ?? enquiry.status}
              </span>
              <div className="my-5 flex gap-2.5">
                {enquiry.email && <QuickAction label="Email" icon={Mail} href={`mailto:${enquiry.email}`} />}
                <QuickAction label="Call" icon={Phone} href={`tel:${enquiry.phone}`} />
                <QuickAction label="WhatsApp" icon={MessageCircle} external
                  href={`https://wa.me/${phone.length === 10 ? '91' : ''}${phone}`} />
              </div>
              {enrolled ? (
                <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  <GraduationCap className="size-4" /> Already Enrolled
                </p>
              ) : (
                <Button asChild className="h-11 w-full max-w-xs rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
                  <Link href={`/admissions?enquiryId=${enquiry.id}`}>Take Admission</Link>
                </Button>
              )}
            </div>
            <section className="border-t p-5">
              <h2 className="mb-4 font-semibold">Contact Information</h2>
              <dl className="space-y-4">
                <ContactNumber phone={enquiry.phone} />
                {enquiry.contact2 && <ContactNumber phone={enquiry.contact2} secondary />}
                {enquiry.email && (
                  <Detail label="Email"><a className="hover:underline" href={`mailto:${enquiry.email}`}>{enquiry.email}</a></Detail>
                )}
                {enquiry.address && <Detail label="Address">{enquiry.address}</Detail>}
              </dl>
            </section>
          </div>

          <Tabs defaultValue="overview" className="min-w-0 gap-0">
            <div className="flex flex-wrap items-center justify-between gap-x-2 border-b px-4 @min-[820px]:px-6">
              <TabsList className="h-16 gap-1 rounded-none bg-transparent p-0">
                <TabsTrigger className={tabStyle} value="overview">Overview</TabsTrigger>
                <TabsTrigger className={tabStyle} value="notes">Notes</TabsTrigger>
              </TabsList>
              <div className="flex items-center gap-2 py-2" role="group" aria-label="Quick actions">
                <EnquiryFormDialog
                  mode="edit"
                  enquiry={enquiry}
                  onSuccess={fetchEnquiry}
                  trigger={<QuickAction label="Edit Enquiry" icon={Edit2} className="size-9" />}
                />
                {canAssign && (
                  <QuickAction label={enquiry.assignedTo ? 'Reassign' : 'Assign'} icon={UserPlus}
                    onClick={() => setIsAssignDialogOpen(true)} className="size-9" />
                )}
                <QuickAction label="Create Proposal" icon={FileText} className="size-9"
                  href={`/proposals/create?enquiryId=${enquiry.id}`} />
                <QuickAction label="Update Status" icon={ArrowUpCircle} className="size-9"
                  onClick={() => setIsStatusDialogOpen(true)} />
              </div>
            </div>
            <TabsContent value="overview" className="divide-y px-5 @min-[820px]:px-7">
              <section className="py-6">
                <h2 className="mb-5 text-lg font-semibold">Enquiry Details</h2>
                <dl className="grid gap-x-5 gap-y-6 @min-[735px]:grid-cols-2">
                  <Detail label="Source">{enquiry.enquirySource?.name}</Detail>
                  <Detail label="Branch">{enquiry.branch?.name}</Detail>
                  <Detail label="Preferred Course">{enquiry.preferredCourse?.name}</Detail>
                  <Detail label="Required Service">{enquiry.requiredService?.name}</Detail>
                </dl>
              </section>
              <section className={cn('my-1 rounded-2xl border-0 p-4', metricPalette.lavender)}>
                <h2 className="mb-5 flex items-center gap-2 font-semibold">
                  <UsersRound className="size-4 text-muted-foreground" /> Staff
                </h2>
                <dl className="grid gap-x-5 gap-y-6 @min-[735px]:grid-cols-2">
                  <Detail label="Assigned To">{enquiry.assignedTo?.name || 'Unassigned'}</Detail>
                  {enquiry.assignedBy && <Detail label="Assigned By">{enquiry.assignedBy.name}</Detail>}
                  <Detail label="Created By">{enquiry.createdBy?.name}</Detail>
                </dl>
              </section>
              <section className="py-6">
                <h2 className="mb-5 flex items-center gap-2 font-semibold">
                  <Clock3 className="size-4 text-muted-foreground" /> Timeline
                </h2>
                <dl className="grid gap-x-5 gap-y-6 @min-[735px]:grid-cols-2">
                  <Detail label="Days in Pipeline">{String(differenceInDays(new Date(), new Date(enquiry.createdAt)))}</Detail>
                  <Detail label="Last Contact">
                    {enquiry.lastContactDate ? format(new Date(enquiry.lastContactDate), 'd MMM yyyy, h:mm a') : 'Never'}
                  </Detail>
                  <Detail label="Created">{format(new Date(enquiry.createdAt), 'd MMM yyyy, h:mm a')}</Detail>
                </dl>
              </section>
            </TabsContent>
            <TabsContent value="notes" className="space-y-6 p-5 @min-[820px]:p-7">
              <section>
                <h2 className="mb-3 text-lg font-semibold">Enquiry Notes</h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">
                  {enquiry.notes || 'No notes available'}
                </p>
              </section>
              {enquiry.feedback && (
                <section className="border-t pt-5">
                  <h2 className="mb-3 font-semibold">Feedback</h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">{enquiry.feedback}</p>
                </section>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <aside aria-label="Enquiry activity" className="min-h-0 min-w-0">
        <EnquiryActivity key={enquiry.id + ':' + enquiry.assignedTo?.id} enquiryId={enquiry.id} initialData={activity} />
      </aside>

      {canAssign && (
        <AssignEnquiryDialog
          open={isAssignDialogOpen}
          onOpenChange={setIsAssignDialogOpen}
          enquiryId={enquiry.id}
          currentAssigneeId={enquiry.assignedTo?.id}
          candidateName={enquiry.candidateName}
          fixedBranchId={enquiry.branch?.id}
          fixedBranchName={enquiry.branch?.name}
          onSuccess={fetchEnquiry}
        />
      )}
      <StatusUpdateDialog
        enquiryId={enquiry.id}
        currentStatus={enquiry.status}
        candidateName={enquiry.candidateName}
        onSuccess={fetchEnquiry}
        open={isStatusDialogOpen}
        onOpenChange={setIsStatusDialogOpen}
      />
    </div>
  );
}
