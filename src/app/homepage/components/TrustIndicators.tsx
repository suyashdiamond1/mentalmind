import Link from 'next/link';
import { ArrowUpRightIcon } from '@heroicons/react/24/outline';
import s from './home.module.css';

const reach = [
  ['56K', 'Student interactions'],
  ['10K', 'Students helped'],
  ['5K', 'Monthly unique users'],
];
export default function TrustIndicators() {
  return (
    <section className={'mm-container ' + s.reach} aria-labelledby="reach-title">
      <div>
        <h2 id="reach-title">
          Our <em>impact.</em>
        </h2>
        <Link prefetch={false} href="/funding-and-impact" className={s.lineLink}>
          Funding &amp; Impact <ArrowUpRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <dl className={s.reachRow}>
        {reach.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              <span>+</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
