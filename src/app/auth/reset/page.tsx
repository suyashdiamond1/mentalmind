'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AccountShell, { Field, Notice } from '@/components/account/AccountShell';
import styles from '@/components/account/account.module.css';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    // Verify that a recovery session is active (user arrived via password reset link)
    const checkRecoverySession = async () => {
      try {
        // Check if there's an active session (restored from URL tokens by Supabase client)
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          // No active session - user may not have clicked the recovery link or it expired
          setError(
            'No recovery session found. Please click the password reset link from your email.'
          );
          return;
        }

        // Session exists - recovery link worked and tokens were restored
        setSessionReady(true);
      } catch {
        setError('Unable to verify recovery session. Please try the password reset link again.');
      }
    };

    checkRecoverySession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    // Validate inputs
    if (!password || !confirm) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    // Verify session is still active before attempting update
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setError('Your recovery session has expired. Please request a new password reset email.');
        setLoading(false);
        return;
      }

      // Session is valid - attempt password update
      const { error } = await updatePassword(password);
      setLoading(false);

      if (error) {
        setError(
          'code' in error && error.code === 'same_password'
            ? 'Your new password must be different from your current password.'
            : 'Unable to update password. Please try a stronger password or request a new link.'
        );
      } else {
        setPassword('');
        setConfirm('');
        setMessage('Your password has been updated.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again or request a new recovery email.');
      setLoading(false);
    }
  };

  return (
    <AccountShell
      title={message ? 'Password updated' : 'Choose a new password'}
      detail={
        message
          ? 'You can now sign in with your new password.'
          : 'Choose a password you haven’t used for this account before.'
      }
    >
      {message ? (
        <Link className="mm-button" href="/login">
          Back to sign in
        </Link>
      ) : !sessionReady ? (
        error ? (
          <div className="grid gap-5">
            <Notice error>{error}</Notice>
            <Link className="mm-button" href="/forgot-password">
              Request a new link
            </Link>
          </div>
        ) : (
          <Notice>Verifying your recovery link…</Notice>
        )
      ) : (
        <form onSubmit={handleSubmit}>
          <Field
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            placeholder="At least 6 characters"
            value={password}
            disabled={loading}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Field
            id="confirm"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            value={confirm}
            disabled={loading}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <Notice error>{error}</Notice>
          <button className="mm-button" disabled={loading}>
            {loading ? 'Updating…' : 'Set new password'}
          </button>
          <Link className={styles.link} href="/forgot-password">
            Request another link
          </Link>
        </form>
      )}
    </AccountShell>
  );
}
