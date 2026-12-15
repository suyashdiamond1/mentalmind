'use client';

import { useState } from 'react';
import { ArrowUpRightIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { contactAddress } from './contactAddress';

interface ContactFormProps {
  formType?: 'student' | 'researcher' | 'industry' | 'general';
  onClose?: () => void;
}

const subjects = {
  student: 'Student enquiry',
  researcher: 'Research enquiry',
  industry: 'Partnership enquiry',
  general: 'General question',
};

const fieldClass =
  'mt-2 w-full rounded-xl border border-[#ced8cd] bg-[#fcfcfa] px-4 py-3 text-base font-normal text-[#193e36] transition-colors placeholder:text-[#687d72] hover:border-[#8ea99c] focus:border-[#18594a] focus:bg-white focus:ring-2 focus:ring-[#18594a]/15';

export default function ContactForm({ formType, onClose }: ContactFormProps) {
  const [attempted, setAttempted] = useState(false);

  function compose(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? '').trim();
    const body = [field('message'), '', field('name'), field('email')].join('\r\n');
    setAttempted(true);
    window.location.href =
      'mailto:' +
      contactAddress +
      '?subject=' +
      encodeURIComponent(field('subject')) +
      '&body=' +
      encodeURIComponent(body);
  }

  return (
    <section
      className="mm-reveal relative rounded-[1.75rem] border border-[#193e36]/10 bg-white p-6 shadow-[0_16px_60px_rgba(44,72,51,0.05)] sm:p-10"
      aria-labelledby="form-title"
    >
      {onClose && (
        <button
          aria-label="Close enquiry form"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-2 hover:bg-[#e3ede1]"
        >
          <XMarkIcon className="size-5" />
        </button>
      )}
      <h2 id="form-title" className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
        Write to us
      </h2>
      <p className="mb-7 mt-3 text-sm leading-relaxed text-[#50665f]">
        Your email app will open a draft. Review it before sending, and leave out personal health
        details.
      </p>
      <form
        method="post"
        onSubmit={compose}
        className="space-y-5 text-sm font-semibold"
        onChange={() => setAttempted(false)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            Your name <span className="font-normal text-[#60726b]">(optional)</span>
            <input
              type="text"
              name="name"
              autoComplete="name"
              maxLength={80}
              className={fieldClass}
            />
          </label>
          <label className="block">
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
              className={fieldClass}
            />
          </label>
        </div>
        <label className="block">
          Subject
          <input
            type="text"
            name="subject"
            defaultValue={formType ? subjects[formType] : ''}
            maxLength={120}
            required
            pattern=".*\S.*"
            className={fieldClass}
          />
        </label>
        <label className="block">
          Message
          <textarea
            name="message"
            rows={5}
            maxLength={1200}
            required
            onChange={({ currentTarget }) => {
              currentTarget.setCustomValidity(
                currentTarget.value.trim() ? '' : 'Please enter a message.'
              );
            }}
            className={fieldClass}
          />
        </label>
        <button type="submit" className="mm-button w-full">
          Open email draft <ArrowUpRightIcon aria-hidden="true" className="size-4" />
        </button>
        {attempted && (
          <p role="status" className="break-words rounded-xl bg-[#e3ede1] p-4 font-normal">
            If your email app didn’t open, copy your message and email {contactAddress} directly.
          </p>
        )}
      </form>
    </section>
  );
}
