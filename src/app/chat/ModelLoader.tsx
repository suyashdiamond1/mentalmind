import { useEffect, useState } from 'react';
import type { ModelProgress } from '@/lib/modelProgress';
import s from './loader.module.css';

export function ModelFlight({ flying }: { flying: boolean }) {
  return (
    <svg
      className={s.flight}
      data-flying={flying}
      viewBox="0 0 198 94"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="152" cy="31" r="17" fill="#f8c18b" />
      <path
        className={s.trail}
        d="M4 68C27 84 72 83 70 61C69 41 43 53 59 68C71 79 90 69 104 54"
        stroke="#629881"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2 5"
      />
      <g className={s.plane}>
        <path d="M63 26 157 9 98 42Z" fill="#89c399" />
        <path d="M63 26 157 9 82 32Z" fill="#b4dcaa" />
        <path d="M98 42 157 9 102 62Z" fill="#164e43" />
        <path d="M102 62 106 44 157 9Z" fill="#307461" />
        <path d="M106 44 157 9 128 69Z" fill="#519e80" />
        <path d="M106 44 157 9 113 46Z" fill="#bce4b5" />
        <path d="M113 46 157 9 128 69Z" fill="#73b992" />
      </g>
      <path d="M40 18Q41 25 46 26Q41 27 40 34Q39 27 34 26Q39 25 40 18Z" fill="#d68a53" />
      <circle cx="179" cy="58" r="2" fill="#d68a53" />
      <ellipse className={s.shadow} cx="117" cy="86" rx="25" ry="2" fill="#477c61" opacity=".15" />
    </svg>
  );
}

function estimate(seconds: number) {
  if (seconds < 10) return 'Less than 10 seconds left';
  if (seconds < 60) return 'About ' + Math.round(seconds / 5) * 5 + ' seconds left';
  const minutes = Math.round(seconds / 60);
  return 'About ' + minutes + (minutes === 1 ? ' minute' : ' minutes') + ' left';
}

export default function ModelLoader({ model }: { model: ModelProgress }) {
  const { progress, stage, phase, etaSeconds } = model;
  const [stalledAt, setStalledAt] = useState<number | null>(null);
  const downloading = phase === 'download';
  // A slow or interrupted connection can make a previous estimate misleading.
  useEffect(() => {
    if (!downloading || etaSeconds === null) return;
    const timeout = window.setTimeout(() => setStalledAt(progress), 15000);
    return () => window.clearTimeout(timeout);
  }, [downloading, etaSeconds, progress]);
  const eta =
    etaSeconds === null
      ? 'Estimating download time…'
      : stalledAt === progress
        ? 'Waiting for more data…'
        : estimate(etaSeconds);
  const known = downloading || progress > 0;
  return (
    <div className={s.progress}>
      <div className={s.label}>
        <span role="status">{stage}</span>
        {known && <span aria-hidden="true">{progress}%</span>}
      </div>
      <div
        key={phase}
        className={s.track}
        role="progressbar"
        aria-label={stage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={known ? progress : undefined}
      >
        <span style={known ? { width: progress + '%' } : undefined} />
      </div>
      <div className={s.detail}>
        {downloading
          ? eta
          : phase === 'cache'
            ? 'Loading from this browser.'
            : phase === 'compile'
              ? 'Getting ready to chat on this device.'
              : 'Checking this device and its saved files.'}
      </div>
    </div>
  );
}
