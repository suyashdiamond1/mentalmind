import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDownIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import s from './funding-impact.module.css';

export const metadata: Metadata = {
  title: 'Funding & Impact | MentalMind Foundation',
  description:
    'Explore MentalMind’s ₹2 crore approved project grant, 56,000+ student interactions, 10,000+ students helped and 5,000+ average monthly unique users.',
  alternates: { canonical: 'https://mentalmind.in/funding-and-impact' },
  openGraph: {
    title: 'Funding & Impact | MentalMind Foundation',
    description:
      '₹2 crore in approved project funding. 56,000+ student interactions. 10,000+ students helped. 5,000+ average monthly unique users.',
    url: 'https://mentalmind.in/funding-and-impact',
    type: 'website',
  },
};

const tranches = [
  { number: '01', percent: 10, amount: '₹20 lakh', condition: 'On signing the grant agreement.' },
  { number: '02', percent: 30, amount: '₹60 lakh', condition: 'After tranche 1 reporting.' },
  { number: '03', percent: 30, amount: '₹60 lakh', condition: 'After tranche 2 reporting.' },
  { number: '04', percent: 30, amount: '₹60 lakh', condition: 'After tranche 3 reporting.' },
];

// A small line drawing based on the homepage print. No external image request.
function Horizon() {
  return (
    <svg className={s.horizon} viewBox="0 0 470 146" aria-hidden="true" fill="none">
      <circle cx="306" cy="53" r="29" fill="#eda675" />
      <g stroke="#337460" strokeWidth=".92">
        {Array.from({ length: 27 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${144 - i * 1.35} C95 ${140 - i * 0.74} 109 ${63 + i * 2.8} 206 ${79 + i * 2.13} S330 ${135 - i * 5} 470 ${9 + i * 5.2}`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function FundingAndImpactPage() {
  return (
    <>
      <a href="#funding-impact-content" className={s.skip}>
        Skip to funding and impact
      </a>
      <Header />
      <main id="funding-impact-content" className={s.report}>
        <div className="mm-container">
          <div className={s.masthead}>
            <h1>
              Funding <em>&amp; Impact</em>
            </h1>
            <Horizon />
          </div>
          <section className={s.grant} aria-labelledby="grant-heading">
            <div>
              <h2 id="grant-heading">Approved project grant</h2>
              <p className={s.amount}>
                <span>₹</span>2 crore
              </p>
            </div>
            <div className={s.copy}>
              <p>
                <strong>Let’s Educate India Foundations</strong> has approved a grant of
                ₹2,00,00,000 for MentalMind Foundation.
              </p>
              <p>
                We’ll use the grant to build student tools, run the platform, improve its technology
                and accessibility, and reach more schools and colleges.
              </p>
              <a className={s.link} href="#funding-plan">
                View funding schedule <ArrowDownIcon aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
        <section id="student-impact" aria-labelledby="student-impact-title" className={s.impact}>
          <div className="mm-container">
            <h2 id="student-impact-title">Student impact</h2>
            <dl>
              <div>
                <dt>Student interactions</dt>
                <dd>
                  56K<span>+</span>
                </dd>
              </div>
              <div>
                <dt>Students helped</dt>
                <dd>
                  10K<span>+</span>
                </dd>
              </div>
              <div id="community-impact">
                <dt>Unique users per month, on average</dt>
                <dd>
                  5K<span>+</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>
        <section
          className={'mm-container ' + s.schedule}
          id="funding-plan"
          aria-labelledby="schedule-title"
        >
          <div>
            <h2 id="schedule-title">Funding schedule</h2>
            <p>The grant is scheduled for release in four instalments.</p>
          </div>
          <div>
            <div className={s.chart} aria-hidden="true">
              {tranches.map(({ number, percent }) => (
                <span key={number} style={{ flexGrow: percent }} />
              ))}
            </div>
            <table aria-labelledby="schedule-title">
              <thead>
                <tr>
                  <th scope="col">Tranche</th>
                  <th scope="col">Share</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Timing</th>
                </tr>
              </thead>
              <tbody>
                {tranches.map(({ number, percent, amount, condition }) => (
                  <tr key={number}>
                    <th scope="row">
                      <i aria-hidden="true" />
                      {number}
                    </th>
                    <td>{percent}%</td>
                    <td>{amount}</td>
                    <td>{condition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className={'mm-container ' + s.foundation}>
          <div>
            <strong>MentalMind Foundation</strong>
            <p>Student &amp; youth mental wellbeing</p>
          </div>
          <Link prefetch={false} className={s.link} href="/contact">
            Contact the foundation <ArrowUpRightIcon aria-hidden="true" />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
