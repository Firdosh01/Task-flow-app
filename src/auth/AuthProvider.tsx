import { useQueryClient } from '@tanstack/react-query';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getRefreshToken, restoreSession, setSession, setSessionExpiredHandler, settleRefresh } from '../api/client';
import * as authApi from '../api/services/auth';
import type { AuthResult } from '../interfaces/user';
import { keys } from '../query/keys';
import { showToast } from '../store/toast';

type Auth = {
  status: 'loading' | 'signedIn' | 'signedOut';
  /** Stores the tokens returned by register or login. */
  start: (result: AuthResult) => Promise<void>;
  /** Signs this device out on the server, then forgets everything locally. */
  signOut: () => Promise<void>;
  /** Forgets the session locally, for when the server has already ended it. */
  clear: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Auth['status']>('loading');

  const reset = useCallback(() => {
    setStatus('signedOut');
    // Never show one account's cached data to the next.
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      reset();
      showToast('Your session ended. Please sign in again.');
    });
    restoreSession().then((session) => setStatus(session ? 'signedIn' : 'signedOut'));
  }, [reset]);

  const start = useCallback(
    async ({ user, accessToken, refreshToken }: AuthResult) => {
      await setSession({ accessToken, refreshToken });
      queryClient.clear();
      queryClient.setQueryData(keys.me, user);
      setStatus('signedIn');
    },
    [queryClient],
  );

  const clear = useCallback(async () => {
    await setSession(null);
    reset();
  }, [reset]);

  const signOut = useCallback(async () => {
    await settleRefresh();
    const token = getRefreshToken();
    // Signing out must work offline too, so a failed request is not fatal.
    if (token) await authApi.logout(token).catch(() => {});
    await clear();
  }, [clear]);

  const value = useMemo(() => ({ status, start, signOut, clear }), [status, start, signOut, clear]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
