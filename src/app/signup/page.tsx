'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

import AccountShell, { Field, Notice } from '@/components/account/AccountShell';
import styles from '@/components/account/account.module.css';

export default function SignupPage() {
  const router = useRouter();
  const { signUp, user } = useAuth();
  const [registered, setRegistered] = useState(false);
  useEffect(() => {
    if (registered && user) router.replace('/dashboard');
  }, [registered, user, router]);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    studentId: '',
    university: '',
    age: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const metadata = {
      // An omitted name would make the profile trigger copy the email prefix.
      full_name: formData.fullName.trim(),
      student_id: formData.studentId,
      university: formData.university,
      age: formData.age ? parseInt(formData.age) : undefined,
    };

    const { error: signUpError } = await signUp(formData.email, formData.password, metadata);

    if (signUpError) {
      const code = 'code' in signUpError ? signUpError.code : null;
      setError(
        code === 'weak_password'
          ? 'Choose a stronger password and try again.'
          : code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit'
            ? 'Please wait a little before trying again.'
            : 'We couldn’t create your account. Check your details or try signing in.'
      );
      setLoading(false);
    } else {
      setRegistered(true);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (registered)
    return (
      <AccountShell
        title={user ? 'Welcome' : 'Check your inbox'}
        detail={
          user
            ? 'Opening your dashboard…'
            : 'If your account needs confirmation, follow the link in your email to finish signing up.'
        }
      >
        <Link href="/login" className="mm-button">
          Go to sign in
        </Link>
      </AccountShell>
    );
  return (
    <AccountShell
      title="Create an account"
      detail="Save your chats and mood check-ins in one place."
      guest
    >
      <form onSubmit={handleSubmit}>
        <Field
          label="Full name"
          id="fullName"
          type="text"
          value={formData.fullName}
          optional
          onChange={handleChange}
          autoComplete="name"
        />
        <Field
          label="Email address"
          id="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <Field
          label="Password"
          id="password"
          type="password"
          value={formData.password}
          minLength={6}
          placeholder="At least 6 characters"
          onChange={handleChange}
          autoComplete="new-password"
        />
        <Field
          label="Confirm password"
          id="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          minLength={6}
          onChange={handleChange}
          autoComplete="new-password"
        />
        <details
          className={styles.more}
          onInvalidCapture={(event) => {
            event.currentTarget.open = true;
          }}
        >
          <summary>
            Student details <span>(optional)</span>
          </summary>
          <div>
            <Field
              label="University"
              id="university"
              type="text"
              optional
              value={formData.university}
              onChange={handleChange}
              autoComplete="organization"
            />
            <Field
              label="Student ID"
              id="studentId"
              type="text"
              optional
              value={formData.studentId}
              onChange={handleChange}
            />
            <Field
              label="Age"
              id="age"
              type="number"
              min={16}
              max={100}
              optional
              value={formData.age}
              onChange={handleChange}
            />
          </div>
        </details>
        <Notice error>{error}</Notice>
        <button type="submit" disabled={loading} className="mm-button">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className={styles.note}>
        Already have an account?{' '}
        <Link className={styles.link} href="/login">
          Sign in
        </Link>
      </p>
    </AccountShell>
  );
}
