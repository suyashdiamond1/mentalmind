'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRightIcon, Bars2Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import Brand from './Brand';
import { EmergencyHelp } from './SOSButton';
import s from './navigation.module.css';

const publicLinks = [
  ['/study-planner', 'Study planner'],
  ['/about', 'About us'],
  ['/funding-and-impact', 'Funding & Impact'],
  ['/contact', 'Contact'],
];

export default function Header() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    const updateHeader = () => setRaised(window.scrollY > 16);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);
  const pathname = usePathname();
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menu.current?.focus();
      }
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [open]);
  const links = user ? [...publicLinks, ['/dashboard', 'Dashboard']] : publicLinks;

  return (
    <header
      className={s.header}
      data-elevated={raised || open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className={s.bar + ' mm-container'}>
        <Brand />
        <nav className={s.links} aria-label="Main" id="site-menu" data-open={open}>
          {links.map(([href, label]) => (
            <Link
              key={href}
              prefetch={false}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link
            prefetch={false}
            className={s.mobileOnly}
            href="/chat/temporary"
            onClick={() => setOpen(false)}
          >
            Temporary chat
          </Link>
          {user ? (
            <button
              className={s.mobileOnly}
              onClick={() => {
                void signOut();
                setOpen(false);
              }}
            >
              Sign out
            </button>
          ) : (
            <Link
              prefetch={false}
              className={s.mobileOnly}
              href="/signup"
              onClick={() => setOpen(false)}
            >
              Create account
            </Link>
          )}
        </nav>
        <div className={s.actions}>
          <EmergencyHelp inline />
          {user ? (
            <button type="button" onClick={() => void signOut()} className={s.signOut}>
              Sign out
            </button>
          ) : (
            <Link prefetch={false} className={s.signIn} href="/login">
              Sign in <ArrowUpRightIcon aria-hidden="true" />
            </Link>
          )}
          <button
            ref={menu}
            type="button"
            className={s.menu}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? <XMarkIcon /> : <Bars2Icon />}
          </button>
        </div>
      </div>
    </header>
  );
}
