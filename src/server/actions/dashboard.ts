'use server';

import { auth } from '@/lib/auth';
import { backendFetch } from '@/lib/api-client';
import type { DashboardOverview } from '@/lib/actions/dashboard';
import { dashboardCacheScope } from '@/lib/dashboard-cache-scope';

export async function refreshDashboard() {
  const session = await auth.api.getSession();
  if (!session) return { success: false as const, status: 401, message: 'Please sign in again' };
  try {
    // The backend performs the database user verification; this session read only verifies the token.
    const overview = await backendFetch<DashboardOverview>('/api/v1/dashboard/overview');
    return { success: true as const, overview,
      scope: dashboardCacheScope(session.user, session.session.cacheIdentity) };
  } catch (error) {
    const status = error instanceof Error && 'status' in error && typeof error.status === 'number' ? error.status : 500;
    return { success: false as const, status, message: 'Could not refresh dashboard' };
  }
}
