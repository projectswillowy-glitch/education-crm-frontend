'use client';

import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
import { useListPageCache } from '@/hooks/use-list-page-cache';
import type { StudentType } from '@/types/data-management';
import { CourseList } from './course-list';
import { ListCacheNotice } from './list-cache-notice';
import { PageContainer, PageHeader } from './ui/page-header';
import { Skeleton } from './ui/skeleton';

export function CachedCourseBrowser({ studentType, finder }: { studentType: StudentType; finder: boolean }) {
  const { user } = useEnquiryPageCounts();
  const list = useListPageCache('courses', { studentType, finder });
  if (list.isLoading) return <PageContainer>
    <PageHeader title={finder ? 'Course Finder' : `${studentType} Courses`} />
    <div role="status" aria-label="Loading courses" className="space-y-3">
      {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-16 w-full" />)}
    </div>
  </PageContainer>;
  return <>
    <ListCacheNotice error={list.error} hasData={!!list.data} refreshing={list.refreshing} onRetry={list.refresh} />
    <CourseList courses={list.data?.courses || null} studentType={studentType} finder={finder}
      canManage={!finder && user.role?.toLowerCase() === 'admin'} onRetry={() => { void list.refresh(); }} />
  </>;
}
