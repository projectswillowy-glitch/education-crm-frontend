import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { CachedDashboard } from '@/components/dashboard/cached-dashboard';
import { dashboardCacheScope } from '@/lib/dashboard-cache-scope';

export default async function Dashboard() {
  const session = await auth.api.getSession();
  if (!session) redirect('/login');
  return <CachedDashboard user={session.user}
    scope={dashboardCacheScope(session.user, session.session.cacheIdentity)} />;
}
