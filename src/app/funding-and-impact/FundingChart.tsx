'use client';

import { useEffect, useRef } from 'react';
import s from './funding-impact.module.css';

export default function FundingChart({ shares }: { shares: number[] }) {
  const chart = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = chart.current;
    if (
      !element ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    // Wait for the schedule to be on screen, even after a quick jump from the grant.
    element.dataset.reveal = 'waiting';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.8) return;
        element.dataset.reveal = 'visible';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -48px 0px', threshold: 0.8 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={chart} className={s.chart} aria-hidden="true">
      {shares.map((percent, i) => (
        <span key={i} style={{ flexGrow: percent }} />
      ))}
    </div>
  );
}
