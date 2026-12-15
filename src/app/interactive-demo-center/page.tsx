import type { Metadata } from 'next';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import InteractiveDemoContent from './components/InteractiveDemoContent';

export const metadata: Metadata = {
  title: 'Interactive demos | MentalMind',
  description:
    'Experience AI in action through hands-on demonstrations. Explore computer vision, natural language processing, predictive analytics, and neural networks with our comprehensive collection of interactive demos.',
};

export default function InteractiveDemoCenterPage() {
  return (
    <>
      <Header />
      <main className="bg-background">
        <InteractiveDemoContent />
      </main>
      <Footer />
    </>
  );
}
