import type { UserSession } from '@/lib/auth';
import type { DashboardOverview } from '@/lib/actions/dashboard';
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

export function DashboardView({ user, overview }: { user: UserSession; overview: DashboardOverview }) {
  const isTelecaller = user.role === 'telecaller';
  const isExecutive = user.role === 'executive';
  const { branch, dashboard: dashboardData, recentEnquiries: enquiriesResult } = overview;
  const branchName = isExecutive && user.branch ? branch?.name || user.branch : undefined;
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
