'use client';

import { useState, useEffect } from 'react';
import { PlayIcon, StopIcon } from '@heroicons/react/24/solid';

export default function BreathingExercise() {
  const [active, setActive] = useState(false);
  const [second, setSecond] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setSecond((s) => (s + 1) % 19), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  const [phase, left] =
    second < 4
      ? ['Inhale', 4 - second]
      : second < 11
        ? ['Hold', 11 - second]
        : ['Exhale', 19 - second];
  const Icon = active ? StopIcon : PlayIcon;
  return (
    <section
      aria-label="Guided breathing"
      className="flex flex-wrap items-center justify-between gap-6 rounded-[26px] bg-[#e3ede1] px-6 py-5 text-[#193e36] sm:px-8"
    >
      <div>
        <h2 className="font-serif text-2xl font-normal tracking-tight">4–7–8 breathing</h2>
        <p className="mb-4 mt-1 max-w-56 text-sm text-[#495f53]">
          Follow the timer at your own pace. Stop whenever you like.
        </p>
        <button
          className="mm-button"
          type="button"
          onClick={() => {
            setActive(!active);
            setSecond(0);
          }}
        >
          <Icon aria-hidden="true" className="size-4" />
          {active ? 'Stop' : 'Start exercise'}
        </button>
      </div>
      <div className="relative mx-auto grid size-36 place-content-center rounded-full border border-[#b0c9b6] text-center">
        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-full border-2 border-[#88ad94] bg-[#c4ddc6] shadow-[inset_0_0_0_8px_#d4e6d5] motion-safe:transition-transform motion-safe:ease-in-out"
          style={{
            transform: active && second < 11 ? 'scale(1)' : 'scale(.72)',
            transitionDuration: active ? (second < 11 ? '4s' : '8s') : '250ms',
          }}
        />
        <span className="relative text-sm font-semibold" aria-live="polite">
          {active ? phase : 'Ready'}
        </span>
        {active && <span className="relative font-serif text-xl tabular-nums">{left}s</span>}
      </div>
    </section>
  );
}
