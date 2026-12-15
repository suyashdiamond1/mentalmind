import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import s from './tour.module.css';

function OpenBook() {
  return (
    <svg viewBox="0 0 156 112" aria-hidden="true" fill="none" className={s.book}>
      <ellipse cx="78" cy="99" rx="54" ry="3" fill="#285a43" opacity=".08" />
      <g>
        <path d="M7 40 57 32 77 46 104 30 149 39 138 83 84 93Q78 99 72 93L18 83Z" fill="#23664f" />
        <path d="M12 38 46 30 78 42 112 30 144 38 135 80 78 92 21 80Z" fill="#81b793" />
        <path d="M15 33Q53 25 78 42Q103 25 141 33L131 78Q99 76 78 91Q57 76 25 78Z" fill="#cedfbb" />
        <path d="M19 28Q56 22 78 42Q100 22 137 28L128 75Q97 71 78 91Q59 71 28 75Z" fill="#91bf9a" />
        <path d="M22 23Q54 18 78 42L78 91Q61 69 31 71Z" fill="#e2edd4" />
        <path d="M22 23Q54 18 78 42V91Z" fill="#b1d4ae" opacity=".55" />
        <path d="M134 23Q102 18 78 42V91Q99 69 125 71Z" fill="#c6dfbc" />
        <path d="M134 23 78 91Q99 69 125 71Z" fill="#dfeccb" />
        <path
          d="M78 43Q59 16 34 13L38 61Q64 68 78 91Z"
          fill="#f1f2d9"
          stroke="#aac79e"
          strokeWidth=".85"
        />
        <path
          d="M78 43Q97 16 122 13L118 61Q92 68 78 91Z"
          fill="#faf5da"
          stroke="#abc7a0"
          strokeWidth=".85"
        />
        <path d="M78 43 122 13Q96 34 78 91Z" fill="#e5ebca" />
        <path d="M78 43Q82 35 91 29L91 65 86 62 81 70Z" fill="#e89b62" />
        <path d="M78 43 81 70 86 62Z" fill="#c8774e" />
        <path
          d="M44 28Q57 32 67 43M45 36Q58 40 68 51M46 44Q58 48 68 59M46 52Q54 54 60 60"
          stroke="#91b098"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
      <path d="M61 3Q62 10 67 11Q62 12 61 19Q60 12 55 11Q60 10 61 3Z" fill="#e69a5f" />
      <circle cx="79" cy="19" r="2" fill="#eba96e" />
    </svg>
  );
}

export default function CTASection() {
  return (
    <section className={'mm-container ' + s.cta} aria-labelledby="planner-heading">
      <OpenBook />
      <div>
        <h2 id="planner-heading">
          Plan your next <em>study session.</em>
        </h2>
        <p>Choose 10, 25 or 45 minutes, including a break and time to review.</p>
      </div>
      <Link prefetch={false} className="mm-button" href="/study-planner">
        Open study planner <ArrowRightIcon aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}
