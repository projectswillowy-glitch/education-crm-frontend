export interface CacheFailure { message: string; status?: number }
export interface CacheSnapshot<T> {
  scope: string | null; data: T | null; error: CacheFailure | null; refreshing: boolean;
}

export function createMemoryCache<T>() {
  const empty: CacheSnapshot<T> = { scope: null, data: null, error: null, refreshing: false };
  let snapshot = empty;
  let generation = 0;
  let pending: Promise<void> | null = null;
  const listeners = new Set<() => void>();
  function publish(next: CacheSnapshot<T>): void {
    snapshot = next;
    for (const listener of listeners) listener();
  }
  function clear(): void {
    generation++;
    pending = null;
    publish(empty);
  }
  function activate(scope: string): void {
    if (snapshot.scope === scope) return;
    clear();
    publish({ ...empty, scope });
  }
  function refresh(scope: string, load: () => Promise<T>): Promise<void> {
    activate(scope);
    if (pending) return pending;
    const started = generation;
    publish({ ...snapshot, refreshing: true, error: null });
    pending = (async () => {
      // Yield before invoking the loader so synchronous failures cannot leave a stuck promise.
      await Promise.resolve();
      try {
        const data = await load();
        if (started === generation) publish({ scope, data, error: null, refreshing: false });
      } catch (error) {
        if (started !== generation) return;
        const failure = error as CacheFailure;
        const denied = [401, 403, 409].includes(failure.status || 0);
        publish({ ...snapshot, data: denied ? null : snapshot.data,
          error: { message: failure.message || 'Dashboard refresh failed', status: failure.status }, refreshing: false });
      } finally {
        if (started === generation) pending = null;
      }
    })();
    return pending;
  }
  return {
    activate, clear, refresh,
    getSnapshot: (scope: string) => snapshot.scope === scope ? snapshot : empty,
    getServerSnapshot: () => empty,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
