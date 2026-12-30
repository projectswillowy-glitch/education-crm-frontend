import assert from 'node:assert/strict';
import test from 'node:test';
import { createMemoryCache } from './dashboard-memory-cache';
import { dashboardCacheScope } from './dashboard-cache-scope';

function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

test('repeat visits retain cached data while a deduplicated refresh is pending', async () => {
  const cache = createMemoryCache<number>();
  await cache.refresh('a', async () => 1);
  const next = deferred<number>();
  let calls = 0;
  const pending = cache.refresh('a', async () => { calls++; return next.promise; });
  assert.equal(cache.refresh('a', async () => 99), pending);
  assert.equal(cache.getSnapshot('a').data, 1);
  assert.equal(cache.getSnapshot('a').refreshing, true);
  next.resolve(2);
  await pending;
  assert.equal(calls, 1);
  assert.equal(cache.getSnapshot('a').data, 2);
});

test('logout clears data and ignores a late response', async () => {
  const cache = createMemoryCache<number>();
  const next = deferred<number>();
  const pending = cache.refresh('a', () => next.promise);
  cache.clear();
  next.resolve(1);
  await pending;
  assert.equal(cache.getSnapshot('a').data, null);
  assert.equal(cache.getSnapshot('a').scope, null);
});

test('changing user cannot expose old data or accept an old response', async () => {
  const cache = createMemoryCache<number>();
  await cache.refresh('a', async () => 1);
  const next = deferred<number>();
  const old = cache.refresh('a', () => next.promise);
  assert.equal(cache.getSnapshot('b').data, null);
  await cache.refresh('b', async () => 2);
  next.resolve(3);
  await old;
  assert.equal(cache.getSnapshot('b').data, 2);
  assert.equal(cache.getSnapshot('a').data, null);
});

test('network failure preserves cached data, denied access clears it, retries recover', async () => {
  const cache = createMemoryCache<number>();
  await cache.refresh('a', async () => 1);
  await cache.refresh('a', async () => { throw new Error('Offline'); });
  assert.equal(cache.getSnapshot('a').data, 1);
  for (const status of [401, 403, 409]) {
    await cache.refresh('a', async () => 1);
    await cache.refresh('a', async () => { throw { status, message: 'Denied' }; });
    assert.equal(cache.getSnapshot('a').data, null);
  }
  await cache.refresh('a', async () => 2);
  assert.equal(cache.getSnapshot('a').data, 2);
  assert.equal(cache.getServerSnapshot().data, null);
});

test('scope includes user, permissions, branch and session identity', () => {
  const user = { id: 'a', role: 'manager', branch: 'b1', permissions: ['enquiries', 'dashboard'] };
  const key = dashboardCacheScope(user, 'session1');
  for (const changed of [{ ...user, id: 'b' }, { ...user, role: 'admin' }, { ...user, branch: 'b2' }, { ...user, permissions: [] }]) {
    assert.notEqual(dashboardCacheScope(changed, 'session1'), key);
  }
  assert.notEqual(dashboardCacheScope(user, 'session2'), key);
  assert.equal(dashboardCacheScope({ ...user, permissions: ['dashboard', 'enquiries'] }, 'session1'), key);
});
