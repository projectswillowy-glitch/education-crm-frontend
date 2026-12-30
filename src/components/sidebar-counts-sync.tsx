'use client';
import { useEffect } from 'react';
import { useEnquiryPageCounts } from '@/components/enquiry/enquiry-page-context';
export function SidebarCountsSync({ counts }: { counts?: { enquiries: number } }) {
  const { setCounts } = useEnquiryPageCounts();
  useEffect(() => { if (counts) setCounts(counts); }, [counts, setCounts]);
  return null;
}
