'use client';

import { Fragment, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  BookOpenIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';
import { Imprint } from '@/components/common/Brand';
import { MoodMark, moodChoices } from '@/components/account/Journal';
import { useAuth } from '@/contexts/AuthContext';
import s from './tour.module.css';

type Mood = (typeof moodChoices)[number]['id'];

const suggestions: Record<Mood, string> = {
  very_happy:
    'Who would love to hear your good news? Send them a voice note while the moment is fresh.',
  happy: 'Think of one thing that made today easier. Could you make room for it again this week?',
  neutral:
    'Pick a small change for the next hour. Try a different study spot or put on a favourite song.',
  sad: 'What could wait until tomorrow? Give yourself permission to set one small task aside.',
  very_sad:
    'Think of someone you trust. If words are hard to find, try “Today feels heavy. Have you got a few minutes?”',
};

function MoodCheckIn() {
  const [mood, setMood] = useState<Mood | null>(null);
  return (
    <div className={s.journal} data-mood={mood ?? undefined}>
      <p id="mood-prompt">How are you feeling?</p>
      <div role="group" aria-labelledby="mood-prompt" className={s.faces}>
        {moodChoices.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mood === id}
            onClick={() => setMood(mood === id ? null : id)}
          >
            <MoodMark value={id} />
            {label}
          </button>
        ))}
      </div>
      <div className={s.suggestion} role="status">
        <p key={mood || 'choose'}>
          {mood ? suggestions[mood] : 'Pick the face that feels most like you today.'}
        </p>
      </div>
      <span>Your choice isn’t saved.</span>
    </div>
  );
}

function Preview({ index }: { index: number }) {
  return (
    <div className={s.preview} data-kind={index}>
      {index === 0 ? (
        <MoodCheckIn />
      ) : index === 1 ? (
        <div className={s.sample} role="group" aria-label="Example conversation">
          <p className={s.question}>
            I’ve got two exams this week and I’m stuck on where to start.
          </p>
          <div className={s.answer}>
            <Imprint />
            <p>That’s a lot to hold in your head. Which subject feels harder to get started on?</p>
          </div>
        </div>
      ) : (
        <a
          href="https://www.nimh.nih.gov/health/topics/anxiety-disorders"
          className={s.reading}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BookOpenIcon className="size-8" aria-hidden="true" />
          <span>National Institute of Mental Health</span>
          <strong>Understanding anxiety</strong>
          <div>
            8 min read <span className="sr-only">Opens in a new tab</span>
            <ArrowUpRightIcon className="size-5" aria-hidden="true" />
          </div>
        </a>
      )}
    </div>
  );
}

export default function DemoCarousel() {
  const [active, setActive] = useState<number | null>(0);
  const { user } = useAuth();
  const choices = [
    {
      name: 'Check in with yourself',
      copy: 'Pick a feeling for a quick suggestion, or use your mood journal to look back over time.',
      href: user ? '/mood-tracker' : '/login',
      action: user ? 'Open your mood journal' : 'Sign in to keep a journal',
    },
    {
      name: 'Talk it through',
      copy: 'Start with one thing on your mind. A temporary chat stays out of your saved history.',
      href: '/chat/temporary',
      action: 'Try a chat',
    },
    {
      name: 'Find a practical guide',
      copy: 'Browse short reads and exercises on study pressure, sleep and everyday worries.',
      href: '/resources',
      action: 'Browse all guides',
    },
  ];

  function toggle(index: number, button: HTMLButtonElement) {
    setActive(active === index ? null : index);
    // Closing an earlier preview can move the tapped heading above the sticky header.
    requestAnimationFrame(() => {
      if (button.getBoundingClientRect().top < 80) button.scrollIntoView({ block: 'start' });
    });
  }

  return (
    <section
      id="tools"
      className={'mm-container mm-reveal ' + s.explore}
      aria-labelledby="explore-heading"
    >
      <div className={s.heading}>
        <h2 id="explore-heading">
          What would help <em>right now?</em>
        </h2>
      </div>
      {choices.map(({ name, copy, href, action }, i) => (
        <Fragment key={name}>
          <div className={s.choice}>
            <h3>
              <button
                type="button"
                aria-expanded={active === i}
                aria-controls={'choice-' + i}
                onClick={(event) => toggle(i, event.currentTarget)}
              >
                <span aria-hidden="true">0{i + 1}</span>
                {name}
                {active === i ? <MinusIcon aria-hidden="true" /> : <PlusIcon aria-hidden="true" />}
              </button>
            </h3>
            <div id={'choice-' + i} hidden={active !== i}>
              <p>{copy}</p>
              <Link prefetch={false} href={href}>
                {action} <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {active === i && <Preview index={i} />}
        </Fragment>
      ))}
      {active === null && (
        <div className={s.rest} aria-hidden="true">
          <Imprint />
        </div>
      )}
    </section>
  );
}
