'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Brand from './Brand';
import { EmergencyHelp } from './SOSButton';
import s from './navigation.module.css';

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className={s.footer}>
      <div className="mm-container">
        <div className={s.footGrid}>
          <div>
            <Brand />
            <p>Everyday mental wellbeing support for students and young people.</p>
          </div>
          <nav aria-label="Student support">
            <h2>Student tools</h2>
            <Link prefetch={false} href="/chat/temporary">
              Temporary chat
            </Link>
            <Link prefetch={false} href="/study-planner">
              Study planner
            </Link>
            <Link prefetch={false} href="/mood-tracker">
              Mood tracker
            </Link>
            <Link prefetch={false} href="/resources">
              Resources
            </Link>
          </nav>
          <nav aria-label="Foundation">
            <h2>Foundation</h2>
            <Link prefetch={false} href="/about">
              About us
            </Link>
            <Link prefetch={false} href="/funding-and-impact">
              Funding &amp; Impact
            </Link>
            <Link prefetch={false} href="/contact">
              Contact
            </Link>
          </nav>
          <nav aria-label="Account">
            <h2>Account</h2>
            <Link prefetch={false} href={user ? '/dashboard' : '/login'}>
              {user ? 'Dashboard' : 'Sign in'}
            </Link>
            <Link prefetch={false} href={user ? '/chat' : '/signup'}>
              {user ? 'Saved chat' : 'Create account'}
            </Link>
            <EmergencyHelp inline />
          </nav>
        </div>
        <div className={s.copyright}>
          <span>© {new Date().getFullYear()} MentalMind Foundation</span>
          <span>
            AI can make mistakes. For medical care, please speak to a qualified professional.
          </span>
        </div>
      </div>
    </footer>
  );
}
