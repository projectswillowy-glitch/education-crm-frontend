// src/lib/auth-client.ts
'use client';

import { clearDashboardCache } from '@/lib/dashboard-client-cache';
import { useState, useEffect } from 'react';
import { changePasswordAction, logoutAction } from '@/lib/actions/auth';

export interface UserSessionData {
  id: string;
  name: string;
  email: string;
  role: string | null;
  branch?: string | null;
}

type SessionData = { user: UserSessionData; session: { id: string } };

async function getSession() {
  try {
    const response = await fetch('/api/auth/session', { cache: 'no-store' });
    if (response.ok) {
      const data: SessionData | null = await response.json();
      return { data, error: null };
    }
  } catch {}
  return { data: null, error: null };
}

export function useSession() {
  const [data, setData] = useState<SessionData | null>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let active = true;
    void getSession().then(({ data }) => {
      if (active) {
        setData(data);
        setIsPending(false);
      }
    });
    return () => { active = false; };
  }, []);

  return { data, isPending, error: null };
}

export const authClient = {
  useSession,
  getSession,

  signIn: {
    async email({ email, password }: { email: string; password: string }) {
      clearDashboardCache();
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
          const result = await res.json().catch(() => null);
          return { error: { message: result?.message || 'Sign-in is unavailable. Please try again.' } };
        }
        clearDashboardCache();
        return { error: null };
      } catch {
        return { error: { message: 'Sign-in is unavailable. Please try again.' } };
      }
    },
  },

  async signOut() {
    clearDashboardCache();
    return logoutAction();
  },

  async changePassword({ currentPassword, newPassword }: {
    currentPassword: string;
    newPassword: string;
    revokeOtherSessions?: boolean;
  }) {
    return changePasswordAction({ currentPassword, newPassword });
  },
};

export default authClient;
