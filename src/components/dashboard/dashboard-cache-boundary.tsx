'use client';

import { useEffect, type ReactNode } from 'react';
import { activateListCacheScope, clearListCaches, invalidateListCaches } from '@/lib/list-client-cache';
import { dashboardClientCache } from '@/lib/dashboard-client-cache';

export function DashboardCacheBoundary({ scope, children }: { scope: string; children: ReactNode }) {
  useEffect(() => {
    dashboardClientCache.activate(scope);
    activateListCacheScope(scope);
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('crm-dashboard-cache') : null;
    if (channel) channel.onmessage = () => { dashboardClientCache.clear(); clearListCaches(); };
    const lists = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('crm-list-cache') : null;
    if (lists) lists.onmessage = event => invalidateListCaches(event.data === 'all' ? undefined : event.data, false);
    return () => { channel?.close(); lists?.close(); dashboardClientCache.clear(); clearListCaches(); };
  }, [scope]);
  return children;
}
