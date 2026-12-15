import { PlusIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import s from './tour.module.css';

const questions = [
  [
    'Do I need an account?',
    'You can start a temporary chat straight away. An account lets you save Cloud chats, keep a mood journal and use your personal dashboard. You can leave your name blank.',
  ],
  [
    'What happens to a temporary chat?',
    'MentalMind keeps the conversation on this page and leaves it out of your saved history. Clear the chat, refresh or leave the page to remove it. Cloud mode sends messages and recent context to the AI service for replies.',
  ],
  [
    'Can I keep messages on my device?',
    'Yes. Choose “On device” in chat. You’ll need a device and browser that support WebGPU. On first use, MentalMind downloads the files it needs to generate AI replies locally. These chats are temporary even when you’re signed in.',
  ],
  [
    'Is this a counselling service?',
    'MentalMind offers AI conversations and self-guided tools. Only a qualified professional can provide clinical care. For time-sensitive help, use Urgent help at the top of the page.',
  ],
];

export default function FeaturesGrid() {
  return (
    <section id="faq" className={'mm-container mm-reveal ' + s.faq}>
      <div>
        <h2>
          Good to <em>know.</em>
        </h2>
        <Link prefetch={false} href="/contact">
          Ask another question
        </Link>
      </div>
      <div>
        {questions.map(([title, copy]) => (
          <details key={title}>
            <summary>
              {title}
              <PlusIcon className="size-5 shrink-0" aria-hidden="true" />
            </summary>
            <p>{copy}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
