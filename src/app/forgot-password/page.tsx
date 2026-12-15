'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import AccountShell, { Field, Notice } from '@/components/account/AccountShell';
import styles from '@/components/account/account.module.css';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const result = await requestPasswordReset(email);
    setLoading(false);
    if (result.error) setError('We couldn’t send a recovery email. Please try again in a moment.');
    else setSent(true);
  }
  return (
    <AccountShell
      title={sent ? 'Check your inbox' : 'Reset your password'}
      detail={
        sent
          ? 'If that email matches an account, we’ve sent a recovery link. Check your spam folder too.'
          : 'Enter the email you use for MentalMind to request a recovery link.'
      }
    >
      {sent ? (
        <Link className="mm-button" href="/login">
          Back to sign in
        </Link>
      ) : (
        <form onSubmit={submit}>
          <Field
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Notice error>{error}</Notice>
          <button className="mm-button" disabled={loading}>
            {loading ? 'Sending…' : 'Send recovery email'}
          </button>
        </form>
      )}
      <p className={styles.note}>
        {sent ? (
          <button className={styles.link} onClick={() => setSent(false)}>
            Try another email
          </button>
        ) : (
          <Link href="/login" className={styles.link}>
            Back to sign in
          </Link>
        )}
      </p>
    </AccountShell>
  );
}
