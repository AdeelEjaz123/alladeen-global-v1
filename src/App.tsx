import Navigation from './components/Navigation';
import Hero from './components/Hero';
import SearchSection from './components/SearchSection';
import FeaturedJobs from './components/FeaturedJobs';
import FeaturedTalent from './components/FeaturedTalent';
import HowItWorks from './components/HowItWorks';
import JobSeeker from './components/JobSeeker';
import Employer from './components/Employer';
import Training from './components/Training';
import ServicesMobility from './components/ServicesMobility';
import Testimonials from './components/Testimonials';
import TrustVerification from './components/TrustVerification';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-white text-[#17211B] flex flex-col">
      {/* 1. Sticky Navigation */}
      <Navigation />

      <main className="flex-grow">
        {/* 2. Hero with layered marketplace composition */}
        <Hero />

        {/* 3. New Global Search and category selector */}
        <SearchSection />

        {/* 4. Featured Opportunities (early marketplace discovery) */}
        <FeaturedJobs />

        {/* 5. Featured Verified Talent */}
        <FeaturedTalent />

        {/* 6. How It Works (interactive Talent vs Employer pathways) */}
        <HowItWorks />

        {/* 7. Candidate Story (illustrative profile & skills) */}
        <JobSeeker />

        {/* 8. Employer Story (illustrative hiring pipeline) */}
        <Employer />

        {/* 9. Accredited Training & Up-skilling */}
        <Training />

        {/* 10. Light Services & Global Mobility Corridors */}
        <ServicesMobility />

        {/* 11. Authenticated Video & Written Testimonials */}
        <Testimonials />

        {/* 12. Truthful Trust & Verification System */}
        <TrustVerification />

        {/* 13. Final Dual-Action Call to Action */}
        <FinalCTA />
      </main>

      {/* 13. Clean Charcoal Footer */}
      <Footer />
    </div>
  );
}

export default App;
