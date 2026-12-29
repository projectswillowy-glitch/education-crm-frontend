'use client';

import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { NotificationList } from './notification-list';
import { getNotifications } from '@/server/actions/notification';

interface NotificationBellProps {
    variant?: 'default' | 'dashboard';
}

export function NotificationBell({ variant = 'default' }: NotificationBellProps = {}) {
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const isDashboard = variant === 'dashboard';

    // Poll for unread count every 30 seconds
    useEffect(() => {
        const fetchCount = async () => {
            const result = await getNotifications();
            if (result.success && typeof result.unreadCount === 'number') {
                setUnreadCount(result.unreadCount);
            }
        };

        fetchCount();
        const interval = setInterval(fetchCount, 30000);
        return () => clearInterval(interval);
    }, [open]); // Also refetch when closed/opened

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                    className={cn(
                        'relative size-10 rounded-xl bg-card text-foreground shadow-sm hover:bg-card/80',
                        isDashboard && 'size-14 shrink-0 rounded-2xl bg-card text-foreground shadow-[0_4px_10px_rgba(16,32,51,0.08)] hover:bg-card/80 sm:size-15'
                    )}
                >
                    <Bell className={isDashboard ? 'size-6' : 'size-5'} strokeWidth={1.7} aria-hidden="true" />
                    {unreadCount > 0 && (
                        <span
                            aria-hidden="true"
                            className={cn(
                                'absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-0.5 text-[10px] font-bold text-white ring-2 ring-card',
                                isDashboard ? 'right-2 top-2' : '-right-0.5 -top-0.5'
                            )}
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[380px] max-w-[calc(100vw-2rem)] p-0" align="end">
                <NotificationList onOpenChange={setOpen} />
            </PopoverContent>
        </Popover>
    );
}
