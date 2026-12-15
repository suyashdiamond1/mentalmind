import type { Metadata } from 'next';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import ContactHero from './components/ContactHero';
import ContactForm from './components/ContactForm';
import ContactInfo from './components/ContactInfo';
import FAQSection from './components/FAQSection';

export const metadata: Metadata = {
  title: 'Contact Us - Student Mental Health Support',
  description:
    'Get in touch with our team. We are here to help with questions, feedback, or support.',
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="mm-container py-12 text-[#193e36] md:py-20">
        <div className="grid items-start gap-9 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="mm-reveal">
            <ContactHero />
            <ContactInfo />
          </div>
          <ContactForm />
        </div>
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
