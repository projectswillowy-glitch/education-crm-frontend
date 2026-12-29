'use client';

import { useEffect, useState } from 'react';
import { IconCalendar } from '@tabler/icons-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { NotificationBell } from '@/components/notifications/notification-bell';

const timeZone = 'Asia/Kolkata';
const dateFormat = new Intl.DateTimeFormat('en-IN', { timeZone, day: 'numeric', month: 'long' });
const weekdayFormat = new Intl.DateTimeFormat('en-IN', { timeZone, weekday: 'long' });
const timeFormat = new Intl.DateTimeFormat('en-IN', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true });

interface DashboardHeaderProps {
  name: string;
  role: string;
  branchName?: string;
  initialTimestamp: number;
}

export function DashboardHeader({ name, role, branchName, initialTimestamp }: DashboardHeaderProps) {
  const [timestamp, setTimestamp] = useState(initialTimestamp);

  useEffect(() => {
    const updateTime = () => setTimestamp(Date.now());
    updateTime();
    const timer = window.setInterval(updateTime, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const date = new Date(timestamp);

  const firstName = name.trim().split(/\s+/)[0] || 'there';
  const formattedRole = role.charAt(0).toUpperCase() + role.slice(1);
  const weekday = weekdayFormat.format(date);

  return (
    <header className="grid min-w-0 gap-3 sm:gap-4 @min-[640px]/dashboard:grid-cols-[minmax(0,1fr)_auto] @min-[640px]/dashboard:items-center">
      <div className="order-2 min-w-0 space-y-1 @min-[640px]/dashboard:order-1">
        <p className="break-words text-xl font-medium leading-snug text-muted-foreground sm:text-2xl xl:text-[25px]">
          Welcome back, <span className="font-semibold text-foreground">{firstName}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
          <time dateTime={date.toISOString()} className="tabular-nums">
            {weekday}, {timeFormat.format(date).toUpperCase()}
          </time>
          <span aria-hidden="true" className="text-muted-foreground/60">·</span>
          <span>{formattedRole}</span>
          {branchName && (
            <>
              <span aria-hidden="true" className="text-muted-foreground/60">·</span>
              <span>{branchName}</span>
            </>
          )}
        </div>
      </div>

      <div className="order-1 flex min-w-0 items-center justify-end gap-3 sm:gap-4 @min-[640px]/dashboard:order-2">
        <SidebarTrigger className="mr-auto size-12 shrink-0 rounded-xl bg-card text-foreground shadow-sm hover:bg-card/80 @min-[640px]/dashboard:mr-0" />

        <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-card p-2 pr-3 shadow-[0_4px_10px_rgba(16,32,51,0.08)] sm:gap-3 sm:pr-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted/80 text-foreground sm:size-11">
            <IconCalendar className="size-6" stroke={1.7} aria-hidden="true" />
          </span>
          <time dateTime={date.toISOString()} className="flex min-w-0 flex-col leading-tight">
            <span className="text-sm font-semibold text-foreground sm:text-base">{dateFormat.format(date)}</span>
            <span className="text-xs font-medium text-muted-foreground sm:text-sm">{weekday}</span>
          </time>
        </div>

        <NotificationBell variant="dashboard" />
      </div>

    </header>
  );
}
