import Link from 'next/link';
import {
  EnvelopeIcon,
  ClockIcon,
  ChatBubbleOvalLeftIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/24/outline';
import { EmergencyHelp } from '@/components/common/SOSButton';
import { contactAddress } from './contactAddress';

export default function ContactInfo() {
  return (
    <section aria-label="Contact information">
      <dl className="divide-y divide-[#193e36]/15 border-y border-[#193e36]/15">
        <div className="flex items-center gap-4 py-5">
          <EnvelopeIcon aria-hidden="true" className="size-6 shrink-0" />
          <div>
            <dt className="text-sm text-[#50665f]">Email us directly</dt>
            <dd>
              <a
                href={'mailto:' + contactAddress}
                className="group flex items-center gap-1 break-all font-semibold hover:underline"
              >
                {contactAddress}{' '}
                <ArrowUpRightIcon
                  className="size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </dd>
          </div>
        </div>
        <div className="flex items-center gap-4 py-5">
          <ClockIcon aria-hidden="true" className="size-6 shrink-0" />
          <div>
            <dt className="text-sm text-[#50665f]">Office hours</dt>
            <dd className="font-semibold">Monday to Friday, 9 am to 5 pm</dd>
          </div>
        </div>
        <div className="flex items-center gap-4 py-5">
          <ChatBubbleOvalLeftIcon aria-hidden="true" className="size-6 shrink-0" />
          <div>
            <dt className="text-sm text-[#50665f]">AI support, available 24/7</dt>
            <dd>
              <Link
                className="group flex items-center gap-1 font-semibold hover:underline"
                href="/chat/temporary"
              >
                Try a temporary chat{' '}
                <ArrowUpRightIcon
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </dd>
          </div>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 rounded-2xl bg-[#f6e9dc] px-5 py-3 text-sm text-[#704125]">
        <p>Email is for general questions.</p>
        <EmergencyHelp inline />
      </div>
    </section>
  );
}
