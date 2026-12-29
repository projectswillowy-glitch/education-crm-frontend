'use client';

import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { NotificationBell } from '@/components/notifications/notification-bell';
import { SIDEBAR_DATA } from '@/constants/navigation';

interface SiteHeaderProps {
  title?: string;
  showGitHubLink?: boolean;
}

const navigation = [...SIDEBAR_DATA.navMain, ...SIDEBAR_DATA.admin, ...SIDEBAR_DATA.navSecondary];

export function SiteHeader({ title }: SiteHeaderProps = {}) {
  const pathname = usePathname();

  if (pathname === '/dashboard') {
    return null;
  }

  const currentSection = navigation
    .filter(({ url }) => pathname === url || pathname.startsWith(`${url}/`))
    .sort((a, b) => b.url.length - a.url.length)[0];
  const pageTitle = title || (pathname === '/profile' ? 'Profile' : currentSection?.title || 'Elevate CRM');

  return (
    <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-border/60 bg-background/90 px-4 backdrop-blur-md lg:px-6">
      <div className="flex w-full min-w-0 items-center gap-3">
        <SidebarTrigger className="size-10 rounded-xl bg-card text-foreground shadow-sm hover:bg-card/80" />
        <span className="min-w-0 truncate text-sm font-semibold text-foreground tracking-tight">{pageTitle}</span>
        <div className="ml-auto flex items-center gap-2.5">
          <NotificationBell />
        </div>
      </div>
    </header>
  );
}
