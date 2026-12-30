'use client';
import { useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { getListCache } from '@/lib/list-client-cache';
import { useEnquiryPageCounts } from './enquiry/enquiry-page-context';
import { StudentList, type StudentListProps } from './student-list';
export function StudentStreamGate({ children, ...props }: StudentListProps & { children: ReactNode }) {
  const { scope } = useEnquiryPageCounts();
  const query = JSON.stringify({ page: 1, limit: 10, studentType: props.studentType });
  const cache = useMemo(() => getListCache(scope, 'students', query), [scope, query]);
  const snapshot = useSyncExternalStore(cache.subscribe, () => cache.getSnapshot(scope), cache.getServerSnapshot);
  const cachedOnArrival = useRef<boolean | null>(null);
  if (cachedOnArrival.current === null && snapshot.scope !== null) cachedOnArrival.current = !!snapshot.data;
  useEffect(() => { if (cachedOnArrival.current === null) cachedOnArrival.current = false; }, []);
  return cachedOnArrival.current ? <StudentList {...props} /> : children;
}
