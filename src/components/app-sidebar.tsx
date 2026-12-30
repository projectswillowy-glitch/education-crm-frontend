'use client';

import Link from 'next/link';
import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { IconInnerShadowTop } from '@tabler/icons-react';

import { NavAdmin } from '@/components/nav-admin';
import { NavMain } from '@/components/nav-main';
import { NavSecondary } from '@/components/nav-secondary';
import { NavUser } from '@/components/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { studentSections, SIDEBAR_DATA, COMPANY_INFO } from '@/constants/navigation';
import type { UserProfile } from '@/types/user';

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user?: UserProfile;
  counts?: {
    enquiries?: number;
  };
}

export function AppSidebar({ user, counts, ...props }: AppSidebarProps) {
  const pathname = usePathname();
  const { counts: enquiryCounts } = useEnquiryPageCounts();
  const activeCounts = enquiryCounts ?? counts;
  const { setOpenMobile } = useSidebar();

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  const navMainWithCounts = SIDEBAR_DATA.navMain.map((item) => {
    if (item.title === 'Enquiries' && activeCounts?.enquiries) {
      return { ...item, badge: activeCounts.enquiries };
    }
    return item;
  });

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border" {...props}>
      <SidebarHeader className="mx-3 border-b border-sidebar-border px-0 py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" className="rounded-xl px-2 hover:bg-transparent">
              <Link href="/dashboard" aria-label={COMPANY_INFO.name}>
                <span className="flex size-8 shrink-0 items-center justify-center text-chart-1">
                  <IconInnerShadowTop className="size-8" stroke={2} aria-hidden="true" />
                </span>
                <span className="truncate text-lg font-bold tracking-tight text-foreground group-data-[collapsible=icon]:hidden">
                  {COMPANY_INFO.name}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="py-2">
        <nav aria-label="CRM navigation" className="flex flex-col gap-2">
          <NavMain items={navMainWithCounts} />
          {studentSections.map(section => (
            <NavMain key={section.title} label={section.title} items={section.items} />
          ))}
          {user?.role === 'admin' && <NavAdmin items={SIDEBAR_DATA.admin} />}
          {user?.role !== 'telecaller' && <NavSecondary items={SIDEBAR_DATA.navSecondary} />}
        </nav>
      </SidebarContent>
      {user && (
        <SidebarFooter className="mx-3 border-t border-sidebar-border px-0 py-3">
          <NavUser user={user} />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
