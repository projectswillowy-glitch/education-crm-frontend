'use client';

import { IconDotsVertical, IconLogout, IconUserCircle } from '@tabler/icons-react';
import { useAction } from 'next-safe-action/hooks';
import { clearDashboardCache } from '@/lib/dashboard-client-cache';
import { logoutAction } from '@/lib/actions/auth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { getInitials } from '@/lib/utils';
import type { UserProfile } from '@/types/navigation';

interface NavUserProps {
  user: UserProfile;
}

export function NavUser({ user }: NavUserProps) {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const { execute: executeLogout, isExecuting: isLoggingOut } = useAction(logoutAction);

  const initials = getInitials(user.name);

  const handleLogout = () => {
    clearDashboardCache();
    executeLogout();
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              isActive={pathname === '/profile'}
              aria-label={`Account menu for ${user.name}`}
              className="group/account h-14 gap-2.5 px-2.5 data-[active=false]:data-[state=open]:bg-sidebar-accent"
            >
              <Avatar className="size-9 shrink-0 rounded-full">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="rounded-full bg-accent font-semibold text-accent-foreground">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 gap-0.5 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold text-foreground group-data-[active=true]/account:text-sidebar-primary-foreground">{user.name}</span>
                <span className="truncate text-xs opacity-75">{user.email}</span>
              </div>
              <IconDotsVertical className="!size-4 group-data-[collapsible=icon]:hidden" stroke={1.7} aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="size-9 rounded-full">
                  <AvatarImage src={user.image || undefined} alt={user.name} />
                  <AvatarFallback className="rounded-full bg-accent font-semibold text-accent-foreground">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <IconUserCircle />
                  Account
                </Link>
              </DropdownMenuItem>
              {/* <DropdownMenuItem asChild>
                <Link href="/billing">
                  <IconCreditCard />
                  Billing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/notifications">
                  <IconNotification />
                  Notifications
                </Link>
              </DropdownMenuItem> */}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer"
            >
              <IconLogout />
              {isLoggingOut ? 'Signing out...' : 'Log out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
