'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import Header from '@/components/common/Header';
import {
  MoodLog,
  MoodMark,
  moodChoices,
  useJournalUser,
  type MoodEntry,
} from '@/components/account/Journal';
import { Notice } from '@/components/account/AccountShell';
import { supabase } from '@/lib/supabase/client';

export default function MoodTrackerPage() {
  const userId = useJournalUser();
  return (
    <>
      <Header />
      <main className="mm-container pb-20 pt-8 text-[#193e36]">
        {userId ? (
          <MoodJournal userId={userId} key={userId} />
        ) : (
          <p role="status">Opening your mood tracker…</p>
        )}
      </main>
    </>
  );
}

function MoodJournal({ userId }: { userId: string }) {
  const [selected, setSelected] = useState<MoodEntry['mood_level']>();
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [entries, setEntries] = useState<MoodEntry[]>();
  const [loadError, setLoadError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const saving = status === 'saving';
  useEffect(() => {
    let active = true;
    async function load() {
      setLoadError(false);
      try {
        const { data, error } = await supabase
          .from('mood_entries')
          .select('id,mood_level,notes,created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(10);
        if (error) throw error;
        if (active) setEntries(data || []);
      } catch {
        if (active) setLoadError(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [userId, refresh]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving || !selected) return;
    setStatus('saving');
    try {
      const { error } = await supabase
        .from('mood_entries')
        .insert({ user_id: userId, mood_level: selected, notes: notes.trim() || null });
      if (error) throw error;
      setStatus('saved');
      setSelected(undefined);
      setNotes('');
      setRefresh((n) => n + 1);
    } catch {
      setStatus('error');
    }
  }

  return (
    <>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        Dashboard
      </Link>
      <div className="mm-reveal mt-9">
        <p className="mm-eyebrow">Mood tracker</p>
        <h1 className="mt-4 font-serif text-[clamp(40px,5.2vw,66px)] font-normal leading-[1.06] tracking-[-.04em]">
          How are you <em>feeling?</em>
        </h1>
        <p className="mt-4 max-w-xl text-base text-[#53665d]">
          Choose the closest match for this moment. Add a few words if you’d like to remember what
          was happening.
        </p>
      </div>
      <div className="mt-9 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <form
          onSubmit={save}
          className="self-start rounded-[26px] border border-[#dae2d7] bg-white p-4 sm:p-8"
        >
          <fieldset disabled={saving}>
            <legend className="mb-5 font-semibold">My mood right now</legend>
            <div className="grid grid-cols-5 gap-1 sm:gap-3">
              {moodChoices.map((m) => (
                <label key={m.id} className="group flex cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="mood"
                    required
                    checked={m.id === selected}
                    value={m.id}
                    onChange={() => {
                      setSelected(m.id);
                      setStatus('idle');
                    }}
                  />
                  <span className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-transparent py-3 text-center text-xs font-medium transition-colors group-hover:bg-[#f1f5ef] peer-checked:border-[#18594a] peer-checked:bg-[#eaf2e9] peer-focus-visible:ring-2 peer-focus-visible:ring-[#18594a] peer-focus-visible:ring-offset-2 sm:text-sm">
                    <span className="block w-[80%] max-w-14 transition-transform duration-300 motion-safe:group-hover:-translate-y-1">
                      <MoodMark value={m.id} />
                    </span>
                    {m.label}
                  </span>
                </label>
              ))}
            </div>
            <label htmlFor="notes" className="mb-2 mt-7 block text-sm font-semibold">
              Notes <span className="font-normal text-[#53665d]">(optional)</span>
            </label>
            <textarea
              id="notes"
              autoComplete="off"
              rows={4}
              className="w-full rounded-2xl border-[#cad8cd] bg-[#fafbf8] p-4 text-base focus:border-[#18594a] focus:ring-[#18594a]"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setStatus('idle');
              }}
              placeholder="What stands out about today?"
            />
          </fieldset>
          <button
            className="mm-button mt-5 w-full disabled:cursor-default disabled:opacity-60"
            disabled={saving || !selected}
          >
            {saving ? 'Saving…' : 'Save check-in'}
          </button>
          {status === 'saved' && (
            <div className="mt-4">
              <Notice>Check-in saved.</Notice>
            </div>
          )}
          {status === 'error' && (
            <div className="mt-4">
              <Notice error>We couldn’t save your check-in. Please try again.</Notice>
            </div>
          )}
        </form>
        <section className="min-w-0">
          <h2 className="border-b border-[#cad8cd] pb-4 font-serif text-[30px] font-normal tracking-tight">
            Recent entries
          </h2>
          {loadError ? (
            <button
              className="mt-5 text-sm underline underline-offset-4"
              onClick={() => setRefresh((n) => n + 1)}
            >
              Couldn’t load entries. Try again
            </button>
          ) : entries ? (
            <MoodLog entries={entries} />
          ) : (
            <p className="mt-5" role="status">
              Loading entries…
            </p>
          )}
          <p className="mt-6 rounded-2xl bg-[#e3ede1] p-5 text-[15px] leading-relaxed">
            As you look back, notice which places, people or routines show up on days you enjoyed.
          </p>
        </section>
      </div>
    </>
  );
}
