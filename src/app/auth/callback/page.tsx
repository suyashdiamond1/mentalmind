'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import AccountShell from '@/components/account/AccountShell';

export default function OAuthCallbackPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Supabase reads the redirect as part of its existing session initialisation.
    if (loading) return;
    if (user) router.replace('/dashboard');
    else if (window.location.search || window.location.hash) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, [loading, user, router]);

  return loading || user ? (
    <AccountShell title="Signing you in" detail="Your dashboard will open in a moment.">
      <p role="status" className="text-sm">
        Checking your session…
      </p>
    </AccountShell>
  ) : (
    <AccountShell
      title="Let’s try again"
      detail="We couldn’t complete sign-in. Please return to the sign-in page and try again."
    >
      <Link href="/login" className="mm-button" replace>
        Back to sign in
      </Link>
    </AccountShell>
  );
}
