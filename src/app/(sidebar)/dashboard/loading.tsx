import { DashboardTotals } from '@/components/dashboard/kpi-card';
import { PageContainer } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { TableSkeletonCard } from '@/components/ui/table-skeleton';
import { dashboardAnalyticsGridClass, dashboardCardClass, dashboardPageClass } from '@/components/dashboard/dashboard-layout';
import { cn } from '@/lib/utils';

export default function DashboardLoading() {
  return (
    <PageContainer className={dashboardPageClass}>
      <div className="space-y-2">
        <p role="status" className="text-xl font-medium text-muted-foreground sm:text-2xl">Loading dashboard…</p>
        <Skeleton className="h-4 w-44 motion-reduce:animate-none" />
      </div>
      <DashboardTotals />
      <div aria-hidden="true" className={dashboardAnalyticsGridClass}>
        {['Activity overview', 'Follow-up queues', 'Conversion & performance'].map((title) => (
          <section key={title} className={cn(dashboardCardClass, 'min-h-64')}>
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
            <Skeleton className="h-8 w-28 motion-reduce:animate-none" />
            <Skeleton className="flex-1 motion-reduce:animate-none" />
          </section>
        ))}
        <div className={cn(dashboardCardClass, '@min-[640px]/dashboard:col-span-2 @min-[960px]/dashboard:col-span-3')}>
          <Skeleton className="h-12 w-full motion-reduce:animate-none" />
        </div>
      </div>
      <div aria-hidden="true" className="motion-reduce:[&_*]:animate-none">
        <TableSkeletonCard rowCount={5} columnCount={3} />
      </div>
    </PageContainer>
  );
}
