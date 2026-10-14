import Navigation from './components/Navigation';
import Hero from './components/Hero';
import TrustedPlatform from './components/TrustedPlatform';
import HowItWorks from './components/HowItWorks';
import JobSeeker from './components/JobSeeker';
import Employer from './components/Employer';
import Training from './components/Training';
import PlatformModules from './components/PlatformModules';
import GlobalOpportunity from './components/GlobalOpportunity';
import WhyChoose from './components/WhyChoose';
import Statistics from './components/Statistics';
import FeaturedJobs from './components/FeaturedJobs';
import FeaturedTalent from './components/FeaturedTalent';
import Companies from './components/Companies';
import Testimonials from './components/Testimonials';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <Hero />
      <TrustedPlatform />
      <HowItWorks />
      <JobSeeker />
      <Employer />
      <Training />
      <PlatformModules />
      <GlobalOpportunity />
      <WhyChoose />
      <Statistics />
      <FeaturedJobs />
      <FeaturedTalent />
      <Companies />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </div>
  );
}

export default App;
