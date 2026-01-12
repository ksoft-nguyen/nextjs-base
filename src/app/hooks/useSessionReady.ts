'use client';

import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook that waits for session to be fully loaded
 * Returns session data and loading state
 */
export function useSessionReady() {
  const { data: session, status } = useSession();
  const [isReady, setIsReady] = useState(false);
  const role = (session?.user as unknown as { role: string })?.role?.toLowerCase();
  const id = (session?.user as unknown as { id: string })?.id;
  const getIdFilter = useCallback(({ fieldName }: { fieldName: string }) => {
    if (!session?.user) return { [fieldName]: 'null' };
    if (role === 'staff') return { [fieldName]: id };
    if (role === 'admin') return {}; // admin xem tất cả
    return { [fieldName]: 'null' }; // các role khác
  }, [session, role, id]);
  useEffect(() => {
    // Session is ready when status is not "loading"
    if (status !== 'loading') {
      setIsReady(true);
    }
  }, [status]);

  return {
    session,
    isLoading: status === 'loading' || !isReady,
    isAuthenticated: !!session,
    isReady, // Added isReady flag for simple session waiting
    status,
    getIdFilter,
    role,
    id
  };
}
