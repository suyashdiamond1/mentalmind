'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import type { Database } from '@/types/database.types';
import { EmergencyHelp } from '@/components/common/SOSButton';

export type MoodEntry = Pick<
  Database['public']['Tables']['mood_entries']['Row'],
  'id' | 'mood_level' | 'notes' | 'created_at'
>;

export const moodChoices = [
  { id: 'very_happy', label: 'Very happy', fill: '#f3d084', mouth: 'M14 25 Q24 43 34 25 Z' },
  { id: 'happy', label: 'Happy', fill: '#c1dcac', mouth: 'M16 27 Q24 36 32 27' },
  { id: 'neutral', label: 'Neutral', fill: '#d7dfd2', mouth: 'M17 29 H31' },
  { id: 'sad', label: 'Sad', fill: '#c4dce1', mouth: 'M17 31 Q24 24 31 31' },
  { id: 'very_sad', label: 'Very sad', fill: '#c4cada', mouth: 'M16 32 Q24 21 32 32' },
] as const;

export function useJournalUser() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);
  return loading ? null : user?.id;
}

export function MoodMark({ value }: { value: MoodEntry['mood_level'] }) {
  const mood = moodChoices.find((item) => item.id === value) ?? moodChoices[2];
  return (
    <svg
      aria-hidden="true"
      className="size-full"
      viewBox="0 0 48 48"
      fill="none"
      stroke="#193e36"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="24" cy="24" r="23" fill={mood.fill} stroke="none" />
      {value === 'very_happy' ? (
        <path d="M13 20 Q16 14 19 20 M29 20 Q32 14 35 20" />
      ) : (
        <path d="M16 18v3 M32 18v3" strokeWidth="3" />
      )}
      {value === 'very_sad' && <path d="M12 15 L18 12 M36 15 L30 12" />}
      <path d={mood.mouth} fill={value === 'very_happy' ? '#193e36' : 'none'} />
    </svg>
  );
}

export function MoodLog({ entries, compact = false }: { entries: MoodEntry[]; compact?: boolean }) {
  if (!entries.length)
    return (
      <p className="my-6 text-[15px] text-[#53665d]">
        Your mood entries will appear here after your first check-in.
      </p>
    );
  return (
    <ul className="divide-y divide-[#dbe2d9]">
      {entries.map((item) => (
        <li key={item.id} className="flex gap-3 py-4">
          <div className="size-10 shrink-0">
            <MoodMark value={item.mood_level} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="font-semibold">
                {moodChoices.find((m) => m.id === item.mood_level)?.label}
              </span>
              <time className="text-xs text-[#546a61]" dateTime={item.created_at}>
                {new Date(item.created_at).toLocaleString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  ...(!compact && { hour: '2-digit', minute: '2-digit' }),
                })}
              </time>
            </div>
            {item.notes && (
              <p
                className={
                  compact
                    ? 'truncate text-sm text-[#53665d]'
                    : 'mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[#53665d]'
                }
              >
                {item.notes}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SupportNote() {
  return (
    <aside className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#d6ded4] py-5 text-sm text-[#52665d]">
      <p>Need help right now? Find a way to reach someone directly.</p>
      <EmergencyHelp inline />
    </aside>
  );
}
