import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import AuthDialog, { type AuthDialogMode } from './components/AuthDialog';
import JobSeekerDashboard from './components/JobSeekerDashboard';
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
import { supabase } from './lib/supabase';

const authCallbackQueryParams = [
  'code',
  'flow_id',
  'error',
  'error_code',
  'error_description',
  'error_uri',
  'access_token',
  'refresh_token',
  'expires_in',
  'expires_at',
  'token_type',
  'provider_token',
  'provider_refresh_token',
];

function hasAuthCallback(url: URL) {
  const hasAuthQuery = authCallbackQueryParams.some((parameter) => url.searchParams.has(parameter));
  if (hasAuthQuery) return true;

  const hashParams = new URLSearchParams(url.hash.slice(1));
  return authCallbackQueryParams.some((parameter) => hashParams.has(parameter));
}

function removeAuthCallbackFromUrl() {
  const url = new URL(window.location.href);
  for (const parameter of authCallbackQueryParams) {
    url.searchParams.delete(parameter);
  }

  const hashParams = new URLSearchParams(url.hash.slice(1));
  if (authCallbackQueryParams.some((parameter) => hashParams.has(parameter))) {
    url.hash = '';
  }

  window.history.replaceState(
    window.history.state,
    '',
    `${url.pathname}${url.search}${url.hash}`,
  );
}

function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [authDialogMode, setAuthDialogMode] = useState<AuthDialogMode>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const callbackPresent = hasAuthCallback(new URL(window.location.href));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthUser(session?.user ?? null);
      setAuthError(null);
      if (!session?.user) setIsDashboardOpen(false);
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        setIsDashboardOpen(Boolean(session?.user));
        if (event === 'SIGNED_IN') setIsAuthDialogOpen(false);
      }
      if (event === 'PASSWORD_RECOVERY') {
        setAuthDialogMode('update-password');
        setIsAuthDialogOpen(true);
      }
    });

    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!isMounted) return;
        setAuthUser(data.session?.user ?? null);
        if (callbackPresent && (error || !data.session)) {
          setAuthError('We could not complete this authentication link. Request a new link and try again.');
          setAuthDialogMode('login');
          setIsAuthDialogOpen(true);
        } else if (error) {
          setAuthError(`Unable to check your sign-in status: ${error.message}`);
        }
      } catch (error: unknown) {
        if (!isMounted) return;
        if (callbackPresent) {
          setAuthError('We could not complete this authentication link. Request a new link and try again.');
          setAuthDialogMode('login');
          setIsAuthDialogOpen(true);
        } else {
          const detail = error instanceof Error ? error.message : 'Please try again.';
          setAuthError(`Unable to check your sign-in status: ${detail}`);
        }
      } finally {
        if (isMounted && callbackPresent) removeAuthCallbackFromUrl();
      }
    };

    void initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const openAuthDialog = (mode: 'login' | 'signup') => {
    setAuthDialogMode(mode);
    setIsAuthDialogOpen(true);
  };
  const closeAuthDialog = useCallback(() => setIsAuthDialogOpen(false), []);
  const toggleDashboard = useCallback(() => setIsDashboardOpen((isOpen) => !isOpen), []);
  const openDashboardFromDialog = useCallback(() => {
    setIsDashboardOpen(true);
    setIsAuthDialogOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#17211B] flex flex-col">
      {/* 1. Sticky Navigation */}
      <Navigation
        isSignedIn={authUser !== null}
        isDashboard={isDashboardOpen}
        onOpenAuth={openAuthDialog}
        onToggleDashboard={toggleDashboard}
      />
      {isAuthDialogOpen && (
        <AuthDialog
          key={authDialogMode}
          open={true}
          initialMode={authDialogMode}
          user={authUser}
          initialError={authError}
          onClose={closeAuthDialog}
          onOpenDashboard={openDashboardFromDialog}
        />
      )}

      {isDashboardOpen && authUser ? (
        <JobSeekerDashboard user={authUser} />
      ) : (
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
      )}

      {/* 13. Clean Charcoal Footer */}
      <Footer />
    </div>
  );
}

export default App;
