'use client';
import Link from 'next/link';
import {
  ArrowUpRightIcon,
  ArrowRightIcon,
  LockClosedIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import BreathPrint from './BreathPrint';
import s from './home.module.css';

export default function HeroSection() {
  const { user, loading } = useAuth();
  return (
    <section className={'mm-container ' + s.hero}>
      <div className={s.intro}>
        <h1>
          <span>A little space</span>{' '}
          <span>
            to <em>breathe.</em>
          </span>
        </h1>
        <p className={s.lead}>
          {user
            ? 'Talk through your day, check in with yourself or take a moment between classes.'
            : 'Talk things through with an AI companion for students. No sign‑in needed.'}
        </p>
        <div className={s.heroActions}>
          <div className={s.pair}>
            <Link className={s.chat} href={user ? '/chat' : '/chat/temporary'}>
              {user ? 'Start a chat' : 'Try temporary chat'}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
            <Link
              className={s.dashboard}
              prefetch={false}
              href={user || loading ? '/dashboard' : '/login'}
            >
              <Squares2X2Icon aria-hidden="true" />
              Dashboard
            </Link>
          </div>
          <p className={s.privacy}>
            <LockClosedIcon aria-hidden="true" />
            <span>
              On-device chats are <strong>100% private</strong>.
            </span>
          </p>
          {user && (
            <Link href="/chat/temporary" prefetch={false} className={s.lineLink}>
              Temporary chat
              <ArrowUpRightIcon className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
      <BreathPrint />
    </section>
  );
}
