import Link from 'next/link';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mm-container mm-reveal py-24 text-center">
        <p className="mm-eyebrow">404 · Page not found</p>
        <h1 className="mx-auto my-7 max-w-3xl font-serif text-5xl font-normal tracking-tight sm:text-7xl">
          Let’s find <em>our way back.</em>
        </h1>
        <p className="mx-auto mb-8 max-w-md text-[#52675d]">
          This link may be out of date. You can go home or start a fresh conversation.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link className="mm-button" href="/homepage">
            Back to home
          </Link>
          <Link className="mm-button mm-secondary" href="/chat/temporary">
            Temporary chat
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
