'use client';
import { useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';

const questions = [
  [
    'Who can see my messages?',
    'Temporary chats stay out of your MentalMind history. In server mode, the AI service processes your messages. With WebLLM in temporary chat, your device generates the replies. Signed-in saved chats use your account history.',
  ],
  [
    'Can MentalMind replace therapy?',
    'No. MentalMind can help you put your feelings into words and find resources. It cannot provide a diagnosis, treatment or professional care.',
  ],
  [
    'Can I use it for free?',
    'Yes. Students can use the basic service for free. You can try temporary chat without creating an account.',
  ],
  [
    'How does the AI understand what I say?',
    'A language model uses the words you send to generate a response. It can misunderstand context or give an inaccurate answer.',
  ],
  [
    'What if I need immediate help?',
    'If you’re in immediate danger, contact local emergency services or go to the nearest emergency department. The Urgent help menu has additional resources.',
  ],
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section
      className="mm-reveal mt-16 grid items-start gap-6 border-t border-[#193e36]/15 py-10 md:mt-24 md:grid-cols-[1fr_1.7fr] md:gap-12 md:pt-16"
      aria-labelledby="questions-title"
    >
      <div>
        <p className="mm-eyebrow">Frequently asked questions</p>
        <h2
          id="questions-title"
          className="mt-4 font-serif text-4xl font-normal tracking-tight sm:text-5xl"
        >
          Good to know
        </h2>
      </div>
      <div>
        {questions.map(([question, answer], index) => (
          <div key={question} className="border-b border-[#193e36]/15">
            <h3>
              <button
                type="button"
                aria-controls={'answer-' + index}
                aria-expanded={open === index}
                onClick={() => setOpen(open === index ? null : index)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-medium transition-colors hover:text-[#547763]"
              >
                {question}
                <PlusIcon
                  className={
                    'size-5 shrink-0 transition-transform duration-300 ' +
                    (open === index ? 'rotate-45' : '')
                  }
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              className={
                'grid transition-[grid-template-rows] duration-300 ' +
                (open === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')
              }
              id={'answer-' + index}
              aria-hidden={open !== index}
            >
              <div className="overflow-hidden">
                <p className="pb-6 leading-relaxed text-[#50665f]">{answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
