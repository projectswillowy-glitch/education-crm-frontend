'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconCirclePlus, IconChevronRight } from '@tabler/icons-react';

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types/navigation';
import { navigation } from '@/config/app';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
interface NavMainProps {
  items: NavItem[];
  label?: string;
}

export function NavMain({ items, label }: NavMainProps) {
  const pathname = usePathname();
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;
  const activeItem = items
    .filter((item) => pathname === item.url || pathname.startsWith(`${item.url}/`))
    .sort((a, b) => b.url.length - a.url.length)[0];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label || 'Main Menu'}</SidebarGroupLabel>
      <SidebarGroupContent className="flex flex-col gap-2">
        {!label && navigation.showQuickCreate && (
          <SidebarMenu>
            <SidebarMenuItem className="flex items-center gap-2">
              <SidebarMenuButton
                tooltip="Quick Create"
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
              >
                <IconCirclePlus stroke={1.7} aria-hidden="true" />
                <span className="group-data-[collapsible=icon]:hidden">Quick Create</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        <SidebarMenu>
          {items.map((item) => {
            const itemLabel = label ? label + ' ' + item.title : item.title;
            const isItemActive = activeItem?.url === item.url;
            const activeSubItem = item.items?.find((subItem) =>
              pathname === subItem.url || pathname.startsWith(`${subItem.url}/`)
            );

            return (
              <SidebarMenuItem key={item.title}>
                {item.items && item.items.length > 0 && !isCollapsed ? (
                  <Collapsible
                    key={`${item.url}-${isItemActive}`}
                    asChild
                    defaultOpen={isItemActive || item.isActive}
                    className="group/collapsible"
                  >
                    <div>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isItemActive && !activeSubItem}
                        >
                          {item.icon && <item.icon stroke={1.7} aria-hidden="true" />}
                          <span className="min-w-0 flex-1 truncate">{item.title}</span>
                          {item.badge ? (
                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                              {item.badge}
                            </span>
                          ) : null}
                          <IconChevronRight className="!size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" stroke={1.7} aria-hidden="true" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="my-1 ml-6 mr-0 translate-x-0 py-1 pl-3 pr-0">
                          {item.items.map((subItem) => {
                            const isSubActive = activeSubItem?.url === subItem.url;
                            return (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={isSubActive}
                                  className="font-medium"
                                >
                                  <Link href={subItem.url} aria-current={isSubActive ? 'page' : undefined}>
                                    <span className="min-w-0 flex-1 truncate">{subItem.title}</span>
                                    {subItem.badge ? (
                                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                        {subItem.badge}
                                      </span>
                                    ) : null}
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            );
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ) : (
                  <SidebarMenuButton
                    asChild
                    tooltip={itemLabel}
                    isActive={isItemActive}
                  >
                    <Link
                      href={item.url}
                      aria-label={item.badge ? `${itemLabel}, ${item.badge}` : itemLabel}
                      aria-current={isItemActive ? 'page' : undefined}
                    >
                      {item.icon && <item.icon stroke={1.7} aria-hidden="true" />}
                      <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                      {item.badge ? (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[11px] font-semibold text-amber-800 group-data-[collapsible=icon]:hidden dark:bg-amber-950 dark:text-amber-200">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
