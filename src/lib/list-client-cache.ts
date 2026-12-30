import { createMemoryCache } from './dashboard-memory-cache';
import type { ListData, ListKind } from '@/types/list-page-cache';

const entries = new Map<string, { kind: ListKind; users: number; cache: ReturnType<typeof createMemoryCache<unknown>> }>();
let activeScope: string | null = null;

export function clearListCaches(): void {
  activeScope = null;
  for (const entry of entries.values()) entry.cache.clear();
}

export function activateListCacheScope(scope: string): void {
  if (activeScope !== null && activeScope !== scope) clearListCaches();
  activeScope = scope;
}

const invalidations = new Set<ListKind | undefined>();
let invalidationQueued = false;
let notifyOtherTabs = false;
export function invalidateListCaches(kind?: ListKind, broadcast = true): void {
  invalidations.add(kind);
  notifyOtherTabs ||= broadcast;
  if (invalidationQueued) return;
  invalidationQueued = true;
  // Form success and its list callback can both invalidate during one update.
  queueMicrotask(() => {
    const kinds = invalidations.has(undefined) ? [undefined] : [...invalidations];
    const notify = notifyOtherTabs;
    invalidations.clear(); invalidationQueued = false; notifyOtherTabs = false;
    for (const entry of entries.values()) {
      if (kinds.includes(undefined) || kinds.includes(entry.kind)) entry.cache.clear();
    }
    for (const changed of kinds) {
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('crm-list-invalidated', { detail: changed }));
      if (notify && typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('crm-list-cache');
        channel.postMessage(changed || 'all');
        channel.close();
      }
    }
  });
}

export function getListCache<K extends ListKind>(scope: string, kind: K, query: string) {
  const key = JSON.stringify([scope, kind, query]);
  let entry = entries.get(key);
  if (!entry) {
    // Bound cached filter/page combinations; mounted lists are never evicted.
    for (const [oldKey, old] of entries) {
      if (entries.size < 60) break;
      if (old.users === 0) { old.cache.clear(); entries.delete(oldKey); }
    }
    entry = { kind, users: 0, cache: createMemoryCache<unknown>() };
    entries.set(key, entry);
  }
  const current = entry;
  return {
    ...current.cache as ReturnType<typeof createMemoryCache<ListData[K]>>,
    subscribe(listener: () => void) {
      current.users++;
      const unsubscribe = current.cache.subscribe(listener);
      return () => { current.users--; unsubscribe(); };
    },
  };
}
