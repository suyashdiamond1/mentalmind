import type { Metadata } from 'next';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import SolutionsInteractive from './components/SolutionsInteractive';

export const metadata: Metadata = {
  title: 'AI examples | MentalMind',
  description:
    'Explore comprehensive AI capabilities with hands-on demonstrations including Natural Language Processing, Computer Vision, Predictive Analytics, Automation, and Recommendation Systems. Compare illustrative case studies, sample metrics and integration examples.',
};

export default function AIShowcasePage() {
  return (
    <>
      <Header />
      <main>
        <SolutionsInteractive />
      </main>
      <Footer />
    </>
  );
}
