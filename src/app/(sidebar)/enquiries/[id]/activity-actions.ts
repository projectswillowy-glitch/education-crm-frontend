'use server';

import { backendFetch } from '@/lib/api-client';

interface ActivityRecord {
  id: string;
  createdBy: { name: string };
  notes: string | null;
  outcome: string | null;
}

export interface EnquiryActivityData {
  assignedTo: string | null;
  calls: (ActivityRecord & { callDate: string; duration: number | null })[];
  followUps: (ActivityRecord & {
    scheduledAt: string;
    updatedAt: string;
    status: 'PENDING' | 'COMPLETED';
  })[];
}

export type ActivityInput =
  | { type: 'call'; callDate: string; duration?: number; outcome: string; notes: string }
  | { type: 'schedule'; scheduledAt: string; notes: string }
  | { type: 'complete'; followUpId: string; outcome: string };

function endpoint(id: string) {
  return `/api/v1/enquiries/${encodeURIComponent(id)}/activity`;
}

export async function getActivity(id: string) {
  try {
    const response = await backendFetch<{ data: EnquiryActivityData }>(endpoint(id));
    return response.data;
  } catch {
    return null;
  }
}

export async function recordActivity(id: string, input: ActivityInput) {
  try {
    await backendFetch(endpoint(id), { method: 'POST', body: JSON.stringify(input) });
    return { success: true };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Could not save activity' };
  }
}
