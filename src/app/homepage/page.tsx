import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import HomepageInteractive from './components/HomepageInteractive';

export const metadata = {
  title: 'MentalMind | Mental wellbeing for students',
  description:
    'Talk through student life, make a quick mood check-in or pause for a quiet moment. Try a temporary chat without an account.',
  alternates: { canonical: 'https://mentalmind.in/homepage' },
};

export default function Homepage() {
  return (
    <>
      <Header />
      <main>
        <HomepageInteractive />
      </main>
      <Footer />
    </>
  );
}
