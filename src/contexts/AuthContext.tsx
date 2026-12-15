'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    metadata?: { full_name?: string; student_id?: string; university?: string; age?: number }
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<{ error: Error | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (password: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function loadAuth() {
  const { isSupabaseConfigured, supabase } = await import('@/lib/supabase/client');
  if (!isSupabaseConfigured()) throw new Error('Sign-in is unavailable.');
  return supabase.auth;
}

const accountPages = [
  '/login',
  '/signup',
  '/forgot-password',
  '/dashboard',
  '/mood-tracker',
  '/chat',
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const requiresAuth = accountPages.includes(pathname) || pathname.startsWith('/auth/');
  const [mode, setMode] = useState<'checking' | 'guest' | 'active'>('checking');
  const active = mode === 'active';
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (active) return;
    const { search, hash } = window.location;
    if (
      requiresAuth ||
      /[?#&](access_token|refresh_token|code|error|error_description)=/.test(search + hash)
    ) {
      setMode('active');
      return;
    }

    // Match the SDK's default key only as a loading hint. Supabase restores the session.
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!url) {
        setMode('guest');
        return;
      }
      const key = 'sb-' + new URL(url).hostname.split('.')[0] + '-auth-token';
      if (window.localStorage.getItem(key) !== null) {
        setMode('active');
        return;
      }
      setMode('guest');
      const onStorage = (event: StorageEvent) => {
        if (event.key === key && event.newValue !== null) setMode('active');
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    } catch {
      // Storage can be disabled. Let Supabase choose its own fallback.
      setMode('active');
    }
  }, [active, pathname, requiresAuth]);

  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void loadAuth()
      .then((auth) => {
        if (disposed) return;
        // The first event carries the restored session, including OAuth redirects.
        const { data } = auth.onAuthStateChange((_event, session) => {
          if (disposed) return;
          setUser(session?.user ?? null);
          setReady(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        if (!disposed) setReady(true);
      });
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [active]);

  function authForAction() {
    setMode('active');
    return loadAuth();
  }

  const signIn = async (email: string, password: string) => {
    try {
      const auth = await authForAction();
      const { error } = await auth.signInWithPassword({
        email,
        password,
      });
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const auth = await authForAction();
      const { error } = await auth.signInWithOAuth({
        provider: 'google',
        options: {
          // Redirect to a dedicated callback page that parses the session
          // from the URL and then navigates to the dashboard.
          redirectTo:
            typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
          scopes: 'openid email profile',
          // Request offline access and force consent so we can obtain refresh tokens
          queryParams: {
            prompt: 'consent',
            access_type: 'offline',
            include_granted_scopes: 'true',
          },
        },
      });

      // When redirect happens the browser will leave the page; return any error for UI handling
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    metadata?: { full_name?: string; student_id?: string; university?: string; age?: number }
  ) => {
    try {
      const auth = await authForAction();
      const { error } = await auth.signUp({
        email,
        password,
        options: {
          data: metadata || {},
        },
      });
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    try {
      const auth = await authForAction();
      const { error } = await auth.signOut();
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      // Determine the redirect URL for recovery link
      let redirectTo: string | undefined;
      if (typeof window !== 'undefined') {
        // Use the current origin to build an absolute URL for the recovery redirect
        const baseUrl = window.location.origin;
        redirectTo = `${baseUrl}/auth/reset`;
      }

      // Sends a password recovery email containing a secure link with recovery tokens
      const auth = await authForAction();
      const { error } = await auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const updatePassword = async (password: string) => {
    try {
      // When user follows the recovery link Supabase will restore the session
      // from the URL. With an active session, updateUser can change the password.
      const auth = await authForAction();
      const { error } = await auth.updateUser({ password });
      return { error };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const value = {
    user,
    // Protect the very first render after client navigation from a public page.
    loading: !ready && (requiresAuth || mode !== 'guest'),
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    requestPasswordReset,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
