'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChatBubbleOvalLeftIcon,
  BookOpenIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import Header from '@/components/common/Header';
import { supabase } from '@/lib/supabase/client';
import { MoodLog, SupportNote, useJournalUser, type MoodEntry } from '@/components/account/Journal';
import type { Database } from '@/types/database.types';

type Chat = Pick<
  Database['public']['Tables']['chat_sessions']['Row'],
  'id' | 'title' | 'session_status' | 'created_at'
>;

const actions = [
  {
    href: '/chat',
    label: 'Start a chat',
    detail: 'Save a conversation to revisit later.',
    Icon: ChatBubbleOvalLeftIcon,
    style: 'bg-[#18594a] text-white',
  },
  {
    href: '/mood-tracker',
    label: 'Track your mood',
    detail: 'Notice how today feels.',
    Icon: CalendarDaysIcon,
    style: 'bg-[#e3ede1]',
  },
  {
    href: '/resources',
    label: 'Browse resources',
    detail: 'Find a guide or a short exercise.',
    Icon: BookOpenIcon,
    style: 'bg-[#f4e4d4]',
  },
];

export default function DashboardPage() {
  const userId = useJournalUser();
  const [data, setData] = useState<{
    owner: string;
    moods: MoodEntry[] | null;
    chats: Chat[] | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setData(null);
    Promise.all([
      supabase
        .from('mood_entries')
        .select('id,mood_level,notes,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('chat_sessions')
        .select('id,title,session_status,created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
    ])
      .then(([moods, chats]) => {
        if (active) setData({ owner: userId, moods: moods.data, chats: chats.data });
      })
      .catch(() => {
        if (active) setData({ owner: userId, moods: null, chats: null });
      });
    return () => {
      active = false;
    };
  }, [userId, attempt]);

  const recent = data?.owner === userId ? data : null;
  const unavailable = (
    <button
      className="mt-5 text-sm underline underline-offset-4"
      onClick={() => setAttempt((n) => n + 1)}
    >
      Couldn’t load entries. Try again
    </button>
  );
  return (
    <>
      <Header />
      <main className="mm-container pb-10 pt-10 text-[#193e36] md:pt-16">
        {!userId ? (
          <p role="status">Opening your dashboard…</p>
        ) : (
          <>
            <div className="mm-reveal flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="mm-eyebrow">Your dashboard</p>
                <h1 className="mt-4 font-serif text-[clamp(42px,6vw,74px)] font-normal leading-[1.05] tracking-[-.045em]">
                  Welcome <em>back.</em>
                </h1>
              </div>
              <Link href="/chat/temporary" className="mm-button mm-secondary">
                Try a temporary chat <ArrowUpRightIcon aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <nav aria-label="Quick actions" className="mm-reveal mt-9 grid gap-4 md:grid-cols-3">
              {actions.map(({ href, label, detail, Icon, style }) => (
                <Link
                  key={href}
                  href={href}
                  className={
                    'group flex flex-col rounded-[24px] p-6 transition-transform duration-300 motion-safe:hover:-translate-y-1 lg:p-8 ' +
                    style
                  }
                >
                  <div className="flex items-center justify-between">
                    <Icon aria-hidden="true" className="size-7" />
                    <ArrowUpRightIcon
                      aria-hidden="true"
                      className="size-5 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                    />
                  </div>
                  <span className="mb-2 mt-5 font-serif text-[28px] leading-tight tracking-[-.035em] md:mt-10">
                    {label}
                  </span>
                  <span className="text-[15px]">{detail}</span>
                </Link>
              ))}
            </nav>
            <div className="mt-12 grid gap-10 md:grid-cols-2 lg:gap-16">
              <section>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-3 border-b border-[#cad8cd] pb-4">
                  <h2 className="font-serif text-[28px] font-normal tracking-tight">
                    Recent moods
                  </h2>
                  <Link
                    href="/mood-tracker"
                    className="flex items-center gap-2 text-sm font-semibold hover:underline"
                  >
                    Mood tracker <ArrowRightIcon aria-hidden="true" className="size-4" />
                  </Link>
                </div>
                {!recent ? (
                  <p role="status" className="mt-5">
                    Loading moods…
                  </p>
                ) : recent.moods ? (
                  <MoodLog entries={recent.moods} compact />
                ) : (
                  unavailable
                )}
              </section>
              <section>
                <h2 className="mb-1 border-b border-[#cad8cd] pb-4 font-serif text-[28px] font-normal tracking-tight">
                  Recent chats
                </h2>
                {!recent ? (
                  <p role="status" className="mt-5">
                    Loading chats…
                  </p>
                ) : !recent.chats ? (
                  unavailable
                ) : recent.chats.length ? (
                  <ul className="divide-y divide-[#dbe2d9]">
                    {recent.chats.map((chat) => (
                      <li key={chat.id}>
                        <Link
                          href={'/chat?session_id=' + encodeURIComponent(chat.id)}
                          className="group flex items-center gap-3 py-4"
                        >
                          <ChatBubbleOvalLeftIcon
                            className="size-10 shrink-0 rounded-full bg-[#e3ede1] p-2.5"
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold group-hover:underline">
                              {chat.title || 'Saved chat'}
                            </p>
                            <p className="text-sm text-[#53665d]">
                              <span className="capitalize">{chat.session_status}</span> ·{' '}
                              {new Date(chat.created_at).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                          <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="my-6 text-[15px] text-[#53665d]">
                    No saved conversations yet.{' '}
                    <Link className="font-semibold underline underline-offset-4" href="/chat">
                      Start a chat
                    </Link>
                  </p>
                )}
              </section>
            </div>
            <SupportNote />
          </>
        )}
      </main>
    </>
  );
}
