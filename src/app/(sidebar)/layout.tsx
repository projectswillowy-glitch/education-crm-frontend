import { EnquiryPageProvider } from '@/components/enquiry/enquiry-page-context';
import { DashboardCacheBoundary } from '@/components/dashboard/dashboard-cache-boundary';
import { dashboardCacheScope } from '@/lib/dashboard-cache-scope';
import type { UserSession } from '@/lib/auth';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import './../globals.css';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { APP_CONFIG, theme } from '@/config/app';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { backendFetch } from '@/lib/api-client';

export const metadata: Metadata = {
  description: APP_CONFIG.description,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth.api.getSession();
  if (!session) {
    redirect('/login');
  }
  const { user } = session;

  const pathname = (await headers()).get('x-crm-pathname');
  const isDashboard = pathname === '/dashboard';
  const isEnquiries = pathname?.startsWith('/enquiries') || pathname?.startsWith('/admissions') || pathname === '/domestic/admissions' || pathname?.startsWith('/domestic') || pathname?.startsWith('/international') || pathname?.startsWith('/admin') || pathname?.startsWith('/reports') || pathname?.startsWith('/invoices') || pathname?.startsWith('/expenses');

  return (
    <DashboardCacheBoundary scope={dashboardCacheScope(user, session.session.cacheIdentity)}>
    <EnquiryPageProvider user={user} scope={dashboardCacheScope(user, session.session.cacheIdentity)} key={dashboardCacheScope(user, session.session.cacheIdentity)}>
      <SidebarProvider
        style={
          {
            '--sidebar-width': theme.sidebarWidth,
            '--header-height': '0px',
          } as React.CSSProperties
        }
      >
        {isEnquiries || isDashboard ? <AppSidebar user={user} /> : <SidebarWithCounts user={user} />}
        <SidebarInset>
          <main className="flex-1 bg-background min-h-[calc(100vh-var(--header-height))]">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </EnquiryPageProvider>
    </DashboardCacheBoundary>
  );
}

async function SidebarWithCounts({ user }: { user: UserSession }) {
  let counts = { enquiries: 0 };
  try {
    counts = await backendFetch('/api/v1/ui/sidebar-counts');
  } catch (err) {
    if (err instanceof Error && 'status' in err && err.status === 401) {
      redirect('/login?expired=1');
    }
    console.error('Failed to fetch sidebar counts:', err);
  }
  return <AppSidebar user={user} counts={counts} />;
}
