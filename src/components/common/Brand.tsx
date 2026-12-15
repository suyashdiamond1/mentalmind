import Link from 'next/link';
import styles from './navigation.module.css';

export function Imprint() {
  return (
    <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={styles.imprint}>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse
          key={i}
          cx="22"
          cy="15"
          rx="6.7"
          ry="13.2"
          transform={'rotate(' + i * 30 + ' 22 22)'}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export default function Brand({ className = '' }: { className?: string }) {
  return (
    <Link href="/homepage" aria-label="MentalMind home" className={styles.brand + ' ' + className}>
      <Imprint />
      <span>MentalMind</span>
    </Link>
  );
}
