export const AUTH_SESSION_KEY = 'x47_workspace_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface WorkspaceSession {
  version: number;
  displayName: string;
  startedAt: string;
  expiresAt: string;
}

function getSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isValidSession(value: unknown): value is WorkspaceSession {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    typeof candidate.displayName === 'string' &&
    candidate.displayName.trim().length > 0 &&
    typeof candidate.startedAt === 'string' &&
    typeof candidate.expiresAt === 'string'
  );
}

/**
 * Reads and validates the local convenience session from sessionStorage.
 * Clears and returns null if missing, corrupted, or expired.
 */
export function getWorkspaceSession(): WorkspaceSession | null {
  const storage = getSessionStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isValidSession(parsed)) {
      storage.removeItem(AUTH_SESSION_KEY);
      return null;
    }

    const expiresMs = Date.parse(parsed.expiresAt);
    if (Number.isNaN(expiresMs) || expiresMs <= Date.now()) {
      storage.removeItem(AUTH_SESSION_KEY);
      return null;
    }

    return parsed;
  } catch {
    storage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

/**
 * Starts a browser-tab convenience session in sessionStorage.
 * Never stores passwords or sensitive credentials.
 */
export function startWorkspaceSession(displayName: string): WorkspaceSession {
  const now = Date.now();
  const session: WorkspaceSession = {
    version: 1,
    displayName: displayName.trim() || 'Usman Khan',
    startedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  };

  const storage = getSessionStorage();
  if (storage) {
    storage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  }

  return session;
}

/**
 * Clears the convenience workspace session from sessionStorage.
 */
export function endWorkspaceSession(): void {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage errors on logout
  }
}
