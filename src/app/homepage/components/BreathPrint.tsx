'use client';

import dynamic from 'next/dynamic';
import { useState, useRef, type PointerEvent } from 'react';
import { PlayIcon } from '@heroicons/react/24/solid';
import type { Practice } from './LinePrint';
import PaperFlight from './PaperFlight';
import s from './pause.module.css';

const PracticeRoom = dynamic(() => import('./PracticeRoom'), {
  ssr: false,
  loading: () => (
    <span className={s.loading} role="status">
      Opening exercise…
    </span>
  ),
});
const practices = [
  ['breathe', 'Breathe', '30 seconds'],
  ['ground', 'Ground', '3 steps'],
  ['focus', 'Focus', '2 minutes'],
] as const;

const playLabels = {
  breathe: 'Start a 30-second breathing exercise',
  ground: 'Start a three-step grounding exercise',
  focus: 'Start a two-minute focus exercise',
};

export default function BreathPrint() {
  const [selected, setSelected] = useState<Practice>('breathe');
  const [hovered, setHovered] = useState<Practice | null>(null);
  const [active, setActive] = useState<{ mode: Practice; origin: string } | null>(null);
  const preview = active?.mode ?? hovered ?? selected;
  const seed = useRef<HTMLSpanElement>(null);

  function start(mode: Practice) {
    const box = seed.current!.getBoundingClientRect();
    setActive({ mode, origin: box.x + box.width / 2 + 'px ' + (box.y + box.height / 2) + 'px' });
    setSelected(mode);
    setHovered(null);
  }
  function follow(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'mouse') return;
    const target = e.currentTarget;
    const x = e.nativeEvent.offsetX / target.clientWidth;
    target.style.setProperty('--turn', ((x - 0.5) * 10).toFixed(1) + 'deg');
  }
  return (
    <div
      className={s.studio}
      role="group"
      aria-label="Short exercises"
      data-mode={preview}
      onPointerLeave={() => setHovered(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
      }}
    >
      <button
        className={s.art}
        type="button"
        aria-label={playLabels[preview]}
        aria-haspopup="dialog"
        title={playLabels[preview]}
        onClick={() => start(preview)}
        onPointerMove={follow}
        onPointerLeave={(e) => e.currentTarget.style.removeProperty('--turn')}
      >
        <span className={s.motion}>
          <PaperFlight mode={preview} />
        </span>
        <span ref={seed} className={s.sun}>
          <PlayIcon aria-hidden="true" />
        </span>
      </button>
      <div className={s.selector}>
        {practices.map(([mode, label, length]) => (
          <button
            key={mode}
            type="button"
            aria-haspopup="dialog"
            aria-label={label + ' · ' + length}
            title={label + ' · ' + length}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setHovered(mode);
            }}
            onFocus={() => setHovered(mode)}
            onClick={() => start(mode)}
          >
            {label}
          </button>
        ))}
      </div>
      {active && (
        <PracticeRoom
          {...active}
          onClose={() => {
            setActive(null);
            setHovered(null);
          }}
        />
      )}
    </div>
  );
}
