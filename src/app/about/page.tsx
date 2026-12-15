import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRightIcon,
  BuildingLibraryIcon,
  InformationCircleIcon,
  ComputerDesktopIcon,
} from '@heroicons/react/24/outline';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

export const metadata = {
  title: 'About us | MentalMind',
  description: 'Meet Suyash Verma and learn why he built MentalMind for students and young people.',
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="text-[#193e36]">
        <section className="mm-container pt-12 pb-14 md:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
            <div className="mm-reveal">
              <p className="mm-eyebrow">About MentalMind</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,5.6vw,5.1rem)] font-normal leading-[1.05] tracking-[-0.045em] text-balance">
                A place to talk, <em className="text-[#486f59]">built by a student.</em>
              </h1>
              <p className="mt-7 max-w-[32rem] text-lg leading-relaxed text-[#50665f]">
                MentalMind began with a question. Where can a student go when things feel
                overwhelming and it’s hard to ask for help?
              </p>
              <a
                href="#our-story"
                className="group mt-8 inline-flex items-center gap-3 font-semibold text-[#18594a]"
              >
                Read the founder’s story
                <ArrowRightIcon
                  aria-hidden="true"
                  className="size-5 rotate-90 transition-transform motion-safe:group-hover:translate-y-1"
                />
              </a>
            </div>
            <figure className="mm-reveal relative mx-auto w-full max-w-[27rem] lg:ml-auto lg:mr-5">
              <div
                className="absolute right-0 sm:-right-[4%] top-[8%] h-[86%] w-full rotate-[4deg] rounded-[50%_50%_2rem_2rem/42%_42%_2rem_2rem] bg-[#e3ede1]"
                aria-hidden="true"
              />
              <div className="relative aspect-[4/4.7] overflow-hidden rounded-[50%_50%_1.6rem_1.6rem/42%_42%_1.6rem_1.6rem] bg-[#e3ede1]">
                <Image
                  src="/founder.png"
                  alt="Suyash Verma"
                  fill
                  priority
                  sizes="(max-width: 540px) 88vw, 432px"
                  className="object-cover object-top transition-transform duration-700 motion-safe:hover:scale-[1.02]"
                />
              </div>
              <figcaption className="relative mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
                <strong className="text-base font-semibold">Suyash Verma</strong>
                <span className="text-[#526a61]">Founder &amp; developer</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section
          id="our-story"
          className="scroll-mt-2 bg-[#e3ede1] py-14 md:py-24"
          aria-labelledby="story-title"
        >
          <div className="mm-container mm-reveal grid gap-8 lg:grid-cols-[1fr_1.55fr] lg:gap-20">
            <div>
              <p className="mm-eyebrow">In Suyash’s words</p>
              <h2
                id="story-title"
                className="mt-4 max-w-lg font-serif text-4xl font-normal leading-tight tracking-tight md:text-5xl"
              >
                How MentalMind began
              </h2>
            </div>
            <div>
              <blockquote className="font-serif text-[clamp(1.45rem,2.35vw,2rem)] leading-[1.44] tracking-[-0.02em]">
                “As a student, I witnessed firsthand the silent epidemic of academic burnout and the
                immense pressure placed on our generation. I also saw the friction involved in
                seeking immediate, private help when things felt overwhelming. I built MentalMind to
                eliminate that friction.”
              </blockquote>
              <p className="mt-7 border-t border-[#193e36]/15 pt-6 leading-relaxed text-[#405d52]">
                Suyash brings his work in competitive programming, systems architecture and applied
                machine learning to a practical challenge. He wants students to be able to talk
                through a tough moment, wherever they are.
              </p>
            </div>
          </div>
        </section>

        <section className="mm-container py-16 md:py-24" aria-label="Our approach">
          <div className="grid gap-12 md:grid-cols-2 md:gap-20">
            <article className="mm-reveal">
              <ComputerDesktopIcon className="mb-5 size-8 text-[#18594a]" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
                A choice about privacy
              </h2>
              <p className="my-5 leading-relaxed text-[#50665f]">
                Choose “On device” in temporary chat to let MentalMind generate AI replies in your
                browser. You’ll need a device and browser that support WebGPU, plus a download on
                first use. In “Cloud” mode, an AI service processes your messages and recent
                context.
              </p>
              <Link
                href="/chat/temporary"
                className="group inline-flex items-center gap-2 font-semibold text-[#18594a]"
              >
                Try temporary chat{' '}
                <ArrowRightIcon
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </article>
            <article className="mm-reveal">
              <BuildingLibraryIcon className="mb-5 size-8 text-[#18594a]" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
                Alongside campus support
              </h2>
              <p className="my-5 leading-relaxed text-[#50665f]">
                For a student who feels unsure about reaching out, a conversation can be a first
                step. We’re building MentalMind to work alongside universities and help students
                find their way to professional support on campus.
              </p>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 font-semibold text-[#18594a]"
              >
                Talk to us about a partnership{' '}
                <ArrowRightIcon
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </article>
          </div>
          <aside className="mt-12 flex gap-4 rounded-2xl bg-[#f6e9dc] p-6 text-sm leading-relaxed text-[#704125] md:mt-16">
            <InformationCircleIcon aria-hidden="true" className="size-6 shrink-0" />
            <p>
              MentalMind offers AI support. It cannot diagnose or treat conditions, replace
              professional care or respond to emergencies. If you’re in immediate danger, contact
              local emergency services.
            </p>
          </aside>
        </section>

        <section className="bg-[#193e36] px-6 py-16 text-center text-[#faf9f3] md:py-24">
          <div className="mm-reveal mx-auto max-w-4xl">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#edc39d]">
              Our mission
            </h2>
            <p className="my-7 font-serif text-3xl leading-tight tracking-tight text-balance md:text-[2.8rem]">
              “To democratize mental health support by providing every student with a private,
              intelligent, and compassionate digital companion, entirely for free.”
            </p>
            <Link href="/funding-and-impact" className="mm-button mm-secondary">
              Explore funding &amp; impact <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
