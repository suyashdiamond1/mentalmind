'use client';

import { useState } from 'react';
import {
  ArrowUpRightIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import Header from '@/components/common/Header';
import { EmergencyHelp } from '@/components/common/SOSButton';
import BreathingExercise from '@/components/common/BreathingExercise';

const library = [
  {
    title: 'Understanding anxiety',
    detail: 'A guide to anxiety disorders, common symptoms and options for support.',
    source: 'National Institute of Mental Health',
    topic: 'Anxiety',
    format: 'Article',
    length: '8 min read',
    url: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
  },
  {
    title: 'The 5–4–3–2–1 grounding exercise',
    detail:
      'A short practice that invites you to notice what you can see, touch, hear, smell and taste.',
    source: 'University of Rochester',
    topic: 'Anxiety',
    format: 'Exercise',
    length: '3 min read',
    url: 'https://www.urmc.rochester.edu/behavioral-health-partners/bhp-blog/april-2018/5-4-3-2-1-coping-technique-for-anxiety.aspx',
  },
  {
    title: 'Coping with depression',
    detail: 'Everyday coping strategies and ways to ask for support.',
    source: 'Mayo Clinic',
    topic: 'Depression',
    format: 'Article',
    length: '10 min read',
    url: 'https://www.mayoclinic.org/diseases-conditions/depression/in-depth/depression/art-20045943',
  },
  {
    title: 'Meditation and sleep',
    detail: 'Explore Headspace’s student plan, guided meditations and audio for winding down.',
    source: 'Headspace',
    topic: 'Stress',
    format: 'App',
    length: '',
    url: 'https://www.headspace.com/studentplan',
  },
  {
    title: 'Building healthy relationships',
    detail: 'Explore communication, respect and boundaries in a relationship.',
    source: 'love is respect',
    topic: 'Relationships',
    format: 'Article',
    length: '6 min read',
    url: 'https://www.loveisrespect.org/healthy-relationships/',
  },
  {
    title: 'Understanding burnout',
    detail: 'A closer look at burnout and the pressures that can contribute to it.',
    source: 'American Psychological Association',
    topic: 'Academic pressure',
    format: 'Article',
    length: '7 min read',
    url: 'https://www.apa.org/monitor/2021/01/ce-burnout',
  },
];
const categories = [
  'All resources',
  'Anxiety',
  'Depression',
  'Stress',
  'Relationships',
  'Academic pressure',
];

export default function ResourcesPage() {
  const [category, setCategory] = useState(categories[0]);
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const matches = library.filter(
    (item) =>
      (category === categories[0] || category === item.topic) &&
      [item.title, item.topic, item.format, item.source, item.detail].some((text) =>
        text.toLowerCase().includes(term)
      )
  );

  return (
    <>
      <Header />
      <main className="mm-container pb-20 pt-10 text-[#193e36] md:pt-16">
        <div className="mm-reveal grid items-center gap-8 xl:grid-cols-[1fr_0.95fr] xl:gap-14">
          <div>
            <p className="mm-eyebrow">Student resources</p>
            <h1 className="mt-4 font-serif text-[clamp(44px,5.6vw,76px)] font-normal leading-[1.05] tracking-[-.045em]">
              The <em>library.</em>
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-[#53665d]">
              Browse a collection of articles, exercises and tools for everyday student life.
            </p>
          </div>
          <BreathingExercise />
        </div>
        <section className="mt-12 border-t border-[#cedacc] pt-8" aria-label="Resource library">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-5">
            <label className="relative order-first w-full xl:order-last xl:w-72">
              <MagnifyingGlassIcon
                aria-hidden="true"
                className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#53665d]"
              />
              <input
                type="search"
                autoComplete="off"
                aria-label="Search resources"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resources"
                className="w-full rounded-full border-[#cad8cd] bg-white py-3 pl-12 pr-4 focus:border-[#18594a] focus:ring-[#18594a]"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
              {categories.map((topic) => (
                <button
                  key={topic}
                  aria-pressed={category === topic}
                  onClick={() => setCategory(topic)}
                  className="rounded-full border border-[#cbd8ca] px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-[#edf3ea] aria-pressed:border-[#18594a] aria-pressed:bg-[#18594a] aria-pressed:text-white"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="mb-4 mt-8 text-sm text-[#53665d]">
            {matches.length} {matches.length === 1 ? 'resource' : 'resources'}
          </p>
          {matches.length ? (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matches.map((item) => (
                <li key={item.url}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full min-h-[270px] flex-col rounded-[22px] border border-[#d8dfd6] bg-white p-6 transition duration-300 hover:border-[#a6b9a3] motion-safe:hover:-translate-y-1 md:p-7"
                  >
                    <div className="mb-7 flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold uppercase tracking-[.1em] text-[#56705e]">
                        {item.topic}
                      </span>
                      <span className="text-xs text-[#596f62]">
                        {item.format}
                        {item.length && ' · ' + item.length}
                      </span>
                    </div>
                    <h2 className="mb-3 font-serif text-[26px] font-normal leading-[1.13] tracking-tight">
                      {item.title}
                    </h2>
                    <p className="mb-6 flex-1 text-[15px] leading-relaxed text-[#53665d]">
                      {item.detail}
                    </p>
                    <span className="flex items-center justify-between gap-2 border-t border-[#e0e5dc] pt-4 text-sm font-semibold text-[#18594a]">
                      {item.source}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRightIcon
                        aria-hidden="true"
                        className="size-5 shrink-0 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl bg-[#e3ede1] px-6 py-10 text-center">
              <h2 className="font-serif text-2xl font-normal">No matches this time.</h2>
              <button
                className="mt-3 font-semibold underline underline-offset-4"
                onClick={() => {
                  setSearch('');
                  setCategory(categories[0]);
                }}
              >
                Clear search and filters
              </button>
            </div>
          )}
        </section>
        <section className="mt-16 grid gap-8 border-t border-[#cedacc] pt-10 md:grid-cols-3">
          <div>
            <h2 className="mb-3 font-serif text-[32px] font-normal leading-tight tracking-tight">
              Talking to someone
            </h2>
            <EmergencyHelp inline />
          </div>
          <div>
            <AcademicCapIcon className="mb-4 size-7" aria-hidden="true" />
            <h3 className="font-semibold">Campus counselling</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#53665d]">
              Check your campus directory for the counselling centre, opening hours and appointment
              details.
            </p>
          </div>
          <div>
            <UserGroupIcon className="mb-4 size-7" aria-hidden="true" />
            <h3 className="font-semibold">Peer support</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#53665d]">
              Ask your student affairs team about peer listeners, student groups and drop-in
              sessions.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
