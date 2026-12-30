'use server';

import { auth } from '@/lib/auth';
import { backendFetch } from '@/lib/api-client';
import { dashboardCacheScope } from '@/lib/dashboard-cache-scope';
import type { ListData, ListInputs, ListKind } from '@/types/list-page-cache';

export async function refreshListPage<K extends ListKind>(kind: K, input: ListInputs[K]) {
  const session = await auth.api.getSession();
  if (!session) return { success: false as const, status: 401, message: 'Please sign in again' };
  try {
    // These existing endpoints still verify the database user and enforce all permissions.
    let data: ListData[ListKind];
    if (kind === 'students') {
      data = await backendFetch<ListData['students']>('/api/v1/workflows/admission-actions/getAdmissionsPage', {
        method: 'POST', body: JSON.stringify({ input }),
      });
      if (!data.success) throw new Error(data.message || 'Could not load students');
    } else if (kind === 'enquiries') {
      const filters = input as ListInputs['enquiries'];
      data = await backendFetch<ListData['enquiries']>('/api/v1/enquiries/page-data', { params: {
        page: filters.page || 1, limit: filters.limit || 20, search: filters.search,
        status: filters.status?.join(','), branchId: filters.branchId, assignedToUserId: filters.assignedToUserId,
        preferredCourseId: filters.preferredCourseId, serviceId: filters.requiredServiceId, source: filters.enquirySourceId,
        startDate: filters.dateFrom ? new Date(filters.dateFrom).toISOString() : undefined,
        endDate: filters.dateTo ? new Date(filters.dateTo).toISOString() : undefined,
        sortBy: filters.sortBy || 'createdAt', sortOrder: filters.sortOrder || 'desc',
        isAssigned: filters.isAssigned === undefined ? undefined : String(filters.isAssigned),
      } });
      if (!data.enquiries.success) throw new Error(data.enquiries.message || 'Could not load enquiries');
      if (data.enquiries.pagination) data.enquiries.pagination.pages = data.enquiries.pagination.totalPages ?? data.enquiries.pagination.pages;
    } else if (kind === 'courses') {
      data = await backendFetch<ListData['courses']>('/api/v1/workflows/admission-actions/getCourseBrowserPage', {
        method: 'POST', body: JSON.stringify(input),
      });
      if (!data.courses) throw new Error('Could not load courses');
    } else {
      throw new Error('Unknown list');
    }
    return { success: true as const, data: data as ListData[K],
      scope: dashboardCacheScope(session.user, session.session.cacheIdentity) };
  } catch (error) {
    const status = error instanceof Error && 'status' in error && typeof error.status === 'number' ? error.status : 500;
    return { success: false as const, status, message: 'Could not refresh list data' };
  }
}
