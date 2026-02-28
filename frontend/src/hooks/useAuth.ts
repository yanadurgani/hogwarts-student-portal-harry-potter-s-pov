import { useState, useCallback } from 'react';
import { Role } from '../backend';

export interface AuthSession {
  userId: bigint;
  role: Role;
  name: string;
  email: string;
}

const SESSION_KEY = 'greengrid_session';

function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...parsed, userId: BigInt(parsed.userId) };
  } catch {
    return null;
  }
}

function saveSession(session: AuthSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      ...session,
      userId: session.userId.toString(),
    }));
  } catch {
    // ignore
  }
}

function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(() => loadSession());

  const login = useCallback((newSession: AuthSession) => {
    saveSession(newSession);
    setSession(newSession);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  return { session, login, logout, isAuthenticated: session !== null };
}
