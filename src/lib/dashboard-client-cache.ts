import { clearListCaches } from './list-client-cache';
import type { DashboardOverview } from '@/lib/actions/dashboard';
import { createMemoryCache } from './dashboard-memory-cache';

// Only effects in client components populate this instance. SSR always reads the empty snapshot.
export const dashboardClientCache = createMemoryCache<DashboardOverview>();

export function clearDashboardCache(): void {
  if (typeof window === 'undefined') return;
  dashboardClientCache.clear();
  clearListCaches();
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel('crm-dashboard-cache');
    channel.postMessage('clear');
    channel.close();
  }
}
