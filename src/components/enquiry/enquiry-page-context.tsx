'use client';

import type { UserProfile } from '@/types/user';
import { createContext, useContext, useState, type ReactNode } from 'react';

type Counts = { enquiries: number };
const EnquiryPageContext = createContext<{
  user: UserProfile;
  counts: Counts | null;
  setCounts: (counts: Counts) => void;
} | null>(null);

export function EnquiryPageProvider({ children, user }: { children: ReactNode; user: UserProfile }) {
  const [counts, setCounts] = useState<Counts | null>(null);
  return <EnquiryPageContext.Provider value={{ user, counts, setCounts }}>{children}</EnquiryPageContext.Provider>;
}

export function useEnquiryPageCounts() {
  const context = useContext(EnquiryPageContext);
  if (!context) throw new Error('EnquiryPageProvider is required');
  return context;
}
