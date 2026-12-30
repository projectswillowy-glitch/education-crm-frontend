import { Suspense } from 'react';
import type { UserSession } from '@/lib/auth';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDashboardOverview } from '@/lib/actions/dashboard';
import type { Enquiry } from '@/types/enquiry';
import { PageContainer } from '@/components/ui/page-header';
import { DashboardTotals } from '@/components/dashboard/kpi-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { ActivityOverview } from '@/components/dashboard/activity-overview';
import { FollowUpQueues } from '@/components/dashboard/follow-up-queues';
import { ConversionPerformance } from '@/components/dashboard/conversion-performance';
import { QuickLinks } from '@/components/dashboard/quick-links';
import { RecentEnquiries } from '@/components/dashboard/recent-enquiries';
import { dashboardAnalyticsGridClass, dashboardPageClass } from '@/components/dashboard/dashboard-layout';

export default async function Dashboard() {
  let session = null;
  try {
    session = await auth.api.getSession({ headers: await headers() });
  } catch (err) {
    console.error('Dashboard session error:', err);
  }

  if (!session) {
    redirect('/login');
  }

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent user={session.user} />
    </Suspense>
  );
}

async function DashboardContent({ user }: { user: UserSession }) {
  const isTelecaller = user.role === 'telecaller';
  const isExecutive = user.role === 'executive';

  let overview;
  try {
    overview = await getDashboardOverview();
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 401) {
      redirect('/login?expired=1');
    }
    throw error;
  }
  const { branch, dashboard: dashboardData, recentEnquiries: enquiriesResult } = overview;
  const branchName = isExecutive && user.branch ? branch?.name || user.branch : undefined;
  if (!enquiriesResult.success && /authentication token|session revoked|sign in again/i.test(enquiriesResult.message || '')) {
    redirect('/login');
  }
  const { stats, followUpStats, recentActivity, performanceMetrics } = dashboardData;
  const recentEnquiriesLoaded = enquiriesResult.success && Array.isArray(enquiriesResult.data);
  const recentEnquiries = recentEnquiriesLoaded ? enquiriesResult.data as Enquiry[] : [];

  const role = user.role || 'telecaller';

  return (
    <PageContainer className={dashboardPageClass}>
      <DashboardHeader name={user.name} role={role} branchName={branchName} initialTimestamp={Date.now()} />

      <DashboardTotals stats={stats} />

      <div className={dashboardAnalyticsGridClass}>
        <ActivityOverview activity={recentActivity} />
        <FollowUpQueues stats={followUpStats} />
        <ConversionPerformance metrics={performanceMetrics} />

        <QuickLinks isTelecaller={isTelecaller} />
      </div>

      <RecentEnquiries
        enquiries={recentEnquiries}
        total={enquiriesResult.pagination?.total}
        loadFailed={!recentEnquiriesLoaded}
        isTelecaller={isTelecaller}
      />
    </PageContainer>
  );
}
