import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import StudyPlanner from './StudyPlanner';

export const metadata = {
  title: 'Study planner | MentalMind',
  description:
    'Plan a 10, 25 or 45 minute study session with a timer, a short break and time to review your work. No sign-in required.',
  alternates: { canonical: 'https://mentalmind.in/study-planner' },
};

export default function StudyPlannerPage() {
  return (
    <>
      <Header />
      <StudyPlanner />
      <Footer />
    </>
  );
}
