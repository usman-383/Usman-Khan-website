import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import {
  endWorkspaceSession,
  getWorkspaceSession,
  startWorkspaceSession,
} from '../services/authService';
import type { WorkspaceSession } from '../services/authService';

interface AuthContextValue {
  session: WorkspaceSession | null;
  isAuthenticated: boolean;
  login: (displayName: string) => void;
  logout: () => void;
  refreshSession: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provides local convenience session state backed by sessionStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<WorkspaceSession | null>(() => getWorkspaceSession());

  const login = useCallback((displayName: string) => {
    const next = startWorkspaceSession(displayName);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    endWorkspaceSession();
    setSession(null);
  }, []);

  const refreshSession = useCallback(() => {
    const current = getWorkspaceSession();
    setSession(current);
    return current !== null;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: session !== null,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
