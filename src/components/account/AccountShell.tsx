'use client';

import { useState, type ReactNode, type InputHTMLAttributes } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  EyeIcon,
  EyeSlashIcon,
  ChatBubbleOvalLeftEllipsisIcon,
} from '@heroicons/react/24/outline';
import Brand from '@/components/common/Brand';
import { EmergencyHelp } from '@/components/common/SOSButton';
import styles from './account.module.css';

interface AccountProps {
  title: string;
  detail: string;
  children: ReactNode;
  guest?: boolean;
}

export default function AccountShell({ title, detail, children, guest }: AccountProps) {
  return (
    <div className={styles.shell}>
      <div className={styles.column}>
        <header className={styles.bar}>
          <Brand />
          <EmergencyHelp inline />
        </header>
        <main className={styles.content}>
          <h1>{title}</h1>
          <p className={styles.detail}>{detail}</p>
          {children}
          {guest && (
            <Link href="/chat/temporary" className={styles.guest}>
              <ChatBubbleOvalLeftEllipsisIcon aria-hidden="true" className="size-5 shrink-0" />
              <span>
                Try a temporary chat <small>No account needed</small>
              </span>
              <ArrowRightIcon aria-hidden="true" className="ml-auto size-4 shrink-0" />
            </Link>
          )}
        </main>
      </div>
      <aside aria-hidden="true" className={styles.landscape}>
        <div>
          <p>
            A moment
            <br />
            to <em>yourself.</em>
          </p>
        </div>
      </aside>
    </div>
  );
}

export function Field({
  label,
  id,
  type,
  optional,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; optional?: boolean }) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  const ToggleIcon = visible ? EyeSlashIcon : EyeIcon;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <div>
        <input
          type={password && visible ? 'text' : type}
          id={id}
          name={id}
          required={!optional}
          {...props}
        />
        {password && (
          <button
            type="button"
            disabled={props.disabled}
            aria-label={visible ? 'Hide ' + label.toLowerCase() : 'Show ' + label.toLowerCase()}
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
          >
            <ToggleIcon className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  if (!children) return null;
  return (
    <p role={error ? 'alert' : 'status'} className={styles.notice}>
      {children}
    </p>
  );
}
