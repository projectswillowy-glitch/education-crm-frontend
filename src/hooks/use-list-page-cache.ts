'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
import { clearDashboardCache } from '@/lib/dashboard-client-cache';
import { getListCache, invalidateListCaches } from '@/lib/list-client-cache';
import { refreshListPage } from '@/server/actions/list-page-cache';
import type { ListData, ListInputs, ListKind } from '@/types/list-page-cache';

export function useListPageCache<K extends ListKind>(kind: K, input: ListInputs[K], initial?: { scope: string; data: ListData[K] }) {
  const { scope, setCounts } = useEnquiryPageCounts();
  const [authFailure, setAuthFailure] = useState<{ scope: string; status: number; message: string } | null>(null);
  const query = JSON.stringify(input);
  const cache = useMemo(() => getListCache(scope, kind, query), [scope, kind, query]);
  const snapshot = useSyncExternalStore(cache.subscribe, () => cache.getSnapshot(scope), cache.getServerSnapshot);
  const refresh = useCallback(() => cache.refresh(scope, async () => {
    const result = await refreshListPage(kind, JSON.parse(query) as ListInputs[K]);
    if (!result.success) throw { status: result.status, message: result.message };
    if (result.scope !== scope) throw { status: 409, message: 'Your session changed. Reload this page.' };
    return result.data;
  }), [cache, scope, kind, query]);

  useEffect(() => {
    if (initial?.scope === scope && !initialized.current && !cache.getSnapshot(scope).data) {
      void cache.refresh(scope, async () => initial.data);
    } else void refresh();
  }, [refresh, cache, scope, initial]);
  useEffect(() => {
    const invalidated = (event: Event) => {
      const changed = (event as CustomEvent<ListKind | undefined>).detail;
      if (!changed || changed === kind) void refresh();
    };
    window.addEventListener('crm-list-invalidated', invalidated);
    return () => window.removeEventListener('crm-list-invalidated', invalidated);
  }, [refresh, kind]);
  useEffect(() => { if (snapshot.data) setCounts(snapshot.data.sidebarCounts); }, [snapshot.data, setCounts]);
  useEffect(() => {
    if ([401, 403, 409].includes(snapshot.error?.status || 0)) {
      // Clear every cached combination after denied access; never render it as stale data.
      setAuthFailure({ scope, status: snapshot.error!.status!, message: snapshot.error!.message });
      clearDashboardCache();
      if (snapshot.error?.status !== 409) window.location.replace('/login?expired=1');
    }
  }, [snapshot.error, scope]);
  const invalidate = useCallback(() => invalidateListCaches(kind), [kind]);
  const failure = authFailure?.scope === scope ? authFailure : null;
  const initialized = useRef(false);
  if (snapshot.scope !== null) initialized.current = true;
  const data = !initialized.current && initial?.scope === scope ? initial.data : snapshot.data;
  return { ...snapshot, data: failure ? null : data, error: failure || snapshot.error,
    refresh, invalidate, isLoading: !failure && !data && !snapshot.error };
}
