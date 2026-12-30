'use client';

import type { CacheFailure } from '@/lib/dashboard-memory-cache';
import { Button } from '@/components/ui/button';

export function ListCacheNotice({ error, hasData, refreshing, onRetry }: {
  error: CacheFailure | null; hasData: boolean; refreshing: boolean; onRetry: () => Promise<void>;
}) {
  if (!error) return refreshing ? <p role="status" className="sr-only">Refreshing list</p> : null;
  return <div role={hasData ? 'status' : 'alert'} className="flex items-center gap-3 p-4 text-sm text-muted-foreground">
    <p>{error.status === 409 ? 'Your session changed. Reload this page to continue.' :
      hasData ? 'Could not refresh. Showing previously loaded data.' : 'Could not load this list. Please try again.'}</p>
    <Button variant="outline" size="sm" onClick={() => {
      if (error.status === 409) window.location.reload(); else void onRetry();
    }}>{error.status === 409 ? 'Reload' : 'Retry'}</Button>
  </div>;
}
