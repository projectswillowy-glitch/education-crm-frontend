'use client';

import type { UserProfile } from '@/types/user';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Counts = { enquiries: number };
const EnquiryPageContext = createContext<{
  user: UserProfile;
  scope: string;
  counts: Counts | null;
  setCounts: (counts: Counts) => void;
} | null>(null);

export function EnquiryPageProvider({ children, user, scope }: { children: ReactNode; user: UserProfile; scope: string }) {
  const [counts, setCounts] = useState<Counts | null>(null);
  useEffect(() => {
    const update = (event: Event) => { setCounts((event as CustomEvent<Counts>).detail); };
    window.addEventListener('crm-sidebar-counts', update);
    return () => window.removeEventListener('crm-sidebar-counts', update);
  }, []);
  return <EnquiryPageContext.Provider value={{ user, scope, counts, setCounts }}>{children}</EnquiryPageContext.Provider>;
}

export function useEnquiryPageCounts() {
  const context = useContext(EnquiryPageContext);
  if (!context) throw new Error('EnquiryPageProvider is required');
  return context;
}
