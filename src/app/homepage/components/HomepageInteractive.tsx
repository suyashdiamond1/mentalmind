import HeroSection from './HeroSection';
import TrustIndicators from './TrustIndicators';
import DemoCarousel from './DemoCarousel';
import FeaturesGrid from './FeaturesGrid';
import CTASection from './CTASection';

export default function HomepageInteractive() {
  return (
    <>
      <HeroSection />
      <DemoCarousel />
      <CTASection />
      <FeaturesGrid />
      <TrustIndicators />
    </>
  );
}
