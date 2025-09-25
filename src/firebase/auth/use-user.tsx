'use client';

import { useUser as useFirebaseUser, UserHookResult } from '@/firebase/provider';

/**
 * Hook to get the current user from Firebase Auth.
 * @returns {UserHookResult} - The user object, loading state, and error.
 */
export function useUser(): UserHookResult {
  const { user, isUserLoading, userError } = useFirebaseUser();
  return { user, isUserLoading, userError };
}
