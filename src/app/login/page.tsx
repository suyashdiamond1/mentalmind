'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import AccountShell, { Field, Notice } from '@/components/account/AccountShell';
import styles from '@/components/account/account.module.css';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      const code = 'code' in signInError ? signInError.code : null;
      setError(
        code === 'email_not_confirmed'
          ? 'Check your inbox for a confirmation link before signing in.'
          : code === 'invalid_credentials'
            ? 'Check your email and password and try again.'
            : 'We couldn’t sign you in. Please try again in a moment.'
      );
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setOauthLoading(true);
    const { error: oAuthError } = await signInWithGoogle();
    if (oAuthError) {
      setError('We couldn’t open Google sign-in. Please try again or use your email.');
      setOauthLoading(false);
    }
  };

  const busy = loading || oauthLoading;
  return (
    <AccountShell
      title="Welcome back"
      detail="Sign in to pick up a conversation or check in with yourself."
      guest
    >
      <button
        onClick={handleGoogleSignIn}
        type="button"
        disabled={busy}
        className="mm-button mm-secondary"
      >
        <svg
          aria-hidden="true"
          className="w-5 h-5"
          viewBox="0 0 533.5 544.3"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#4285F4"
            d="M533.5 278.4c0-18.5-1.6-36.2-4.6-53.4H272v101h146.9c-6.3 33.8-25 62.5-53.6 81.6v67.9h86.6c50.6-46.6 81.6-115.3 81.6-197.1z"
          />
          <path
            fill="#34A853"
            d="M272 544.3c72.6 0 133.6-24.1 178.1-65.3l-86.6-67.9c-24.1 16.2-55 25.7-91.5 25.7-70.4 0-130-47.5-151.4-111.4H31.3v69.9C75.8 486.5 167 544.3 272 544.3z"
          />
          <path
            fill="#FBBC05"
            d="M120.6 326.4c-10.8-31.9-10.8-66.7 0-98.6V157.9H31.3c-39.4 78.5-39.4 171.3 0 249.8l89.3-81.3z"
          />
          <path
            fill="#EA4335"
            d="M272 107.7c38.9 0 73.9 13.4 101.4 39.9l76-76C405.8 24.6 344.8 0 272 0 167 0 75.8 57.8 31.3 142.8l89.3 69.9C142 155.2 201.6 107.7 272 107.7z"
          />
        </svg>
        {oauthLoading ? 'Connecting to Google…' : 'Sign in with Google'}
      </button>
      <div className={styles.divider}>or use email</div>
      <form onSubmit={handleSubmit}>
        <Field
          label="Email address"
          id="email"
          type="email"
          value={email}
          autoComplete="email"
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          value={password}
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <Link className={styles.forgot} href="/forgot-password">
          Forgot password?
        </Link>
        <Notice error>{error}</Notice>
        <button type="submit" disabled={busy} className="mm-button">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className={styles.note}>
        New to MentalMind?{' '}
        <Link className={styles.link} href="/signup">
          Create an account
        </Link>
      </p>
    </AccountShell>
  );
}
