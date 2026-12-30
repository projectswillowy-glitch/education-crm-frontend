'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { UserSession } from '@/lib/auth';
import { dashboardClientCache, clearDashboardCache } from '@/lib/dashboard-client-cache';
import { refreshDashboard } from '@/server/actions/dashboard';
import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
import { DashboardSkeleton } from './dashboard-skeleton';
import { DashboardView } from './dashboard-view';
import { Button } from '@/components/ui/button';
import { PageContainer } from '@/components/ui/page-header';

export function CachedDashboard({ user, scope }: { user: UserSession; scope: string }) {
  const snapshot = useSyncExternalStore(dashboardClientCache.subscribe,
    () => dashboardClientCache.getSnapshot(scope), dashboardClientCache.getServerSnapshot);
  const { setCounts } = useEnquiryPageCounts();
  const revalidate = useCallback(() => dashboardClientCache.refresh(scope, async () => {
    const result = await refreshDashboard();
    if (!result.success) throw { status: result.status, message: result.message };
    if (result.scope !== scope) throw { status: 409, message: 'Session changed' };
    return result.overview;
  }), [scope]);

  useEffect(() => {
    void revalidate();
  }, [revalidate]);
  useEffect(() => {
    if (snapshot.data) setCounts(snapshot.data.sidebarCounts);
  }, [snapshot.data, setCounts]);
  useEffect(() => {
    if (![401, 403].includes(snapshot.error?.status || 0)) return;
    clearDashboardCache();
    window.location.replace('/login?expired=1');
  }, [snapshot.error]);

  if (!snapshot.data) {
    if (!snapshot.error) return <DashboardSkeleton />;
    return <PageContainer><div role="alert" className="space-y-3 p-4">
      <p>{snapshot.error.status === 409 ? 'Your session changed. Reload the dashboard to continue.' : 'Could not load the dashboard. Please try again.'}</p>
      <Button onClick={() => { if (snapshot.error?.status === 409) window.location.reload(); else void revalidate(); }}>
        {snapshot.error.status === 409 ? 'Reload dashboard' : 'Retry'}
      </Button>
    </div></PageContainer>;
  }
  return <div aria-busy={snapshot.refreshing}>
    {snapshot.refreshing && <p role="status" className="sr-only">Refreshing dashboard</p>}
    {snapshot.error && <div role="status" className="flex items-center gap-3 px-4 pt-3 text-sm text-muted-foreground">
      <p>Could not refresh. Showing previously loaded dashboard data.</p>
      <Button variant="outline" size="sm" onClick={() => { void revalidate(); }}>Retry</Button>
    </div>}
    <DashboardView user={user} overview={snapshot.data} />
  </div>;
}
