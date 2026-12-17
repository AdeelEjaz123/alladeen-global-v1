import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import AuthDialog, { type AuthDialogMode } from './components/AuthDialog';
import RoleSelectionModal from './components/RoleSelectionModal';
import PublicDirectoryPage from './components/PublicDirectoryPage';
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
import AdminPortal from './components/admin/AdminPortal';
import AdminAccessDenied from './components/admin/AdminAccessDenied';
import AgentPortal from './components/agent/AgentPortal';
import AgentAccessDenied from './components/agent/AgentAccessDenied';
import type { AgentProfile } from './components/agent/agentTypes';
import EmployerPortal from './components/employer/EmployerPortal';
import EmployerAccessDenied from './components/employer/EmployerAccessDenied';
import type { EmployerMeData } from './components/employer/employerTypes';
import InstitutionPortal from './components/institution/InstitutionPortal';
import InstitutionAccessDenied from './components/institution/InstitutionAccessDenied';
import type { InstitutionMeData } from './components/institution/institutionTypes';
import { LearnerLMSDashboard } from './components/lms/LearnerLMSDashboard';
import { supabase } from './lib/supabase';
import { apiGet } from './lib/api';
import { LoaderCircle, GraduationCap } from 'lucide-react';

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
  const [dashboardSection, setDashboardSection] = useState<'available-jobs' | 'profile-overview' | 'career-agent'>('available-jobs');
  const [isRoleSelectionOpen, setIsRoleSelectionOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(false);
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  const [isCheckingAgent, setIsCheckingAgent] = useState(false);
  const [employerData, setEmployerData] = useState<EmployerMeData | null>(null);
  const [isCheckingEmployer, setIsCheckingEmployer] = useState(false);
  const [institutionData, setInstitutionData] = useState<InstitutionMeData | null>(null);
  const [isCheckingInstitution, setIsCheckingInstitution] = useState(false);

  // Sync route path on back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    let isMounted = true;
    const currentUrl = new URL(window.location.href);
    const callbackPresent = hasAuthCallback(currentUrl);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      setAuthUser(session?.user ?? null);
      if (event === 'SIGNED_OUT') {
        setIsDashboardOpen(false);
        setAuthError(null);
        setIsAdmin(false);
        setAgentProfile(null);
        setEmployerData(null);
        setInstitutionData(null);
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        if (event === 'SIGNED_IN') {
          setIsAuthDialogOpen(false);
          if (
            window.location.pathname !== '/admin' &&
            window.location.pathname !== '/agent' &&
            window.location.pathname !== '/employer' &&
            window.location.pathname !== '/institution' &&
            window.location.pathname !== '/lms'
          ) {
            setIsDashboardOpen(Boolean(session?.user));
            if (session?.user) {
              const seenKey = `alladeen_role_prompt_seen_${session.user.id}`;
              if (!window.localStorage.getItem(seenKey)) {
                setIsRoleSelectionOpen(true);
              }
            }
          }
        }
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

  // Check admin status against the server
  useEffect(() => {
    let active = true;
    if (!authUser) return;

    void Promise.resolve().then(() => {
      if (active) setIsCheckingAdmin(true);
    });
    apiGet<{ isAdmin: boolean }>('/admin/me')
      .then((res) => {
        if (active) setIsAdmin(Boolean(res?.isAdmin));
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      })
      .finally(() => {
        if (active) setIsCheckingAdmin(false);
      });

    return () => {
      active = false;
    };
  }, [authUser]);

  // Check agent status against the server
  useEffect(() => {
    let active = true;
    if (!authUser) {
      void Promise.resolve().then(() => {
        if (active) setAgentProfile(null);
      });
      return;
    }

    void Promise.resolve().then(() => {
      if (active) setIsCheckingAgent(true);
    });
    apiGet<AgentProfile>('/agent/me')
      .then((res) => {
        if (active) setAgentProfile(res);
      })
      .catch(() => {
        if (active) setAgentProfile(null);
      })
      .finally(() => {
        if (active) setIsCheckingAgent(false);
      });

    return () => {
      active = false;
    };
  }, [authUser]);

  // Check employer status against the server
  useEffect(() => {
    let active = true;
    if (!authUser) {
      void Promise.resolve().then(() => {
        if (active) setEmployerData(null);
      });
      return;
    }

    void Promise.resolve().then(() => {
      if (active) setIsCheckingEmployer(true);
    });
    apiGet<EmployerMeData>('/employer/me')
      .then((res) => {
        if (active) setEmployerData(res);
      })
      .catch(() => {
        if (active) setEmployerData(null);
      })
      .finally(() => {
        if (active) setIsCheckingEmployer(false);
      });

    return () => {
      active = false;
    };
  }, [authUser]);

  // Check institution status against the server
  useEffect(() => {
    let active = true;
    if (!authUser) {
      void Promise.resolve().then(() => {
        if (active) setInstitutionData(null);
      });
      return;
    }

    void Promise.resolve().then(() => {
      if (active) setIsCheckingInstitution(true);
    });
    apiGet<InstitutionMeData>('/institution/me')
      .then((res) => {
        if (active) setInstitutionData(res);
      })
      .catch(() => {
        if (active) setInstitutionData(null);
      })
      .finally(() => {
        if (active) setIsCheckingInstitution(false);
      });

    return () => {
      active = false;
    };
  }, [authUser]);

  const openAuthDialog = (mode: 'login' | 'signup') => {
    setAuthDialogMode(mode);
    setIsAuthDialogOpen(true);
  };
  const closeAuthDialog = useCallback(() => setIsAuthDialogOpen(false), []);
  const toggleDashboard = useCallback(() => {
    if (
      currentPath === '/admin' ||
      currentPath === '/agent' ||
      currentPath === '/employer' ||
      currentPath === '/institution' ||
      currentPath === '/lms'
    ) {
      navigate('/');
      setIsDashboardOpen(true);
    } else {
      setIsDashboardOpen((isOpen) => !isOpen);
    }
  }, [currentPath, navigate]);

  const openDashboardFromDialog = useCallback(() => {
    if (currentPath === '/admin') {
      navigate('/admin');
    } else if (currentPath === '/agent') {
      navigate('/agent');
    } else if (currentPath === '/employer') {
      navigate('/employer');
    } else if (currentPath === '/institution') {
      navigate('/institution');
    } else if (currentPath === '/lms') {
      navigate('/lms');
    } else {
      setIsDashboardOpen(true);
    }
    setIsAuthDialogOpen(false);
  }, [currentPath, navigate]);

  // Protected /admin area
  if (currentPath.startsWith('/admin')) {
    if (isCheckingAdmin) {
      return (
        <div className="min-h-screen bg-[#F8FAF7] flex flex-col items-center justify-center">
          <LoaderCircle size={36} className="animate-spin text-[#108A00] mb-3" />
          <p className="text-sm font-medium text-[#526057]">
            Verifying administrative authorization...
          </p>
        </div>
      );
    }

    if (!authUser || !isAdmin) {
      return (
        <>
          <AdminAccessDenied
            user={authUser}
            onOpenAuth={() => openAuthDialog('login')}
            onReturnHome={() => navigate('/')}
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
        </>
      );
    }

    return (
      <AdminPortal
        user={authUser}
        onExitAdmin={() => navigate('/')}
      />
    );
  }

  // Protected /agent area
  if (currentPath.startsWith('/agent')) {
    if (isCheckingAgent) {
      return (
        <div className="min-h-screen bg-[#F8FAF7] flex flex-col items-center justify-center">
          <LoaderCircle size={36} className="animate-spin text-[#108A00] mb-3" />
          <p className="text-sm font-medium text-[#526057]">
            Verifying Agent authorization...
          </p>
        </div>
      );
    }

    if (!authUser || !agentProfile?.isApprovedAgent) {
      return (
        <>
          <AgentAccessDenied
            userEmail={authUser?.email}
            onReturnHome={() => navigate('/')}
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
        </>
      );
    }

    return (
      <AgentPortal
        user={authUser}
        agentProfile={agentProfile}
        onReturnHome={() => navigate('/')}
      />
    );
  }

  // Protected /employer area
  if (currentPath.startsWith('/employer')) {
    if (isCheckingEmployer) {
      return (
        <div className="min-h-screen bg-[#F8FAF7] flex flex-col items-center justify-center">
          <LoaderCircle size={36} className="animate-spin text-[#108A00] mb-3" />
          <p className="text-sm font-medium text-[#526057]">
            Verifying Employer authorization...
          </p>
        </div>
      );
    }

    if (!authUser || !employerData?.isApprovedEmployer) {
      return (
        <>
          <EmployerAccessDenied
            userEmail={authUser?.email}
            onReturnHome={() => navigate('/')}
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
        </>
      );
    }

    return (
      <EmployerPortal
        user={authUser}
        employerData={employerData}
        onReturnHome={() => navigate('/')}
      />
    );
  }

  // Protected /institution area
  if (currentPath.startsWith('/institution')) {
    if (isCheckingInstitution) {
      return (
        <div className="min-h-screen bg-[#F8FAF7] flex flex-col items-center justify-center">
          <LoaderCircle size={36} className="animate-spin text-[#108A00] mb-3" />
          <p className="text-sm font-medium text-[#526057]">
            Verifying Training Institution authorization...
          </p>
        </div>
      );
    }

    if (!authUser || !institutionData?.isApprovedInstitution) {
      return (
        <>
          <InstitutionAccessDenied
            userEmail={authUser?.email}
            onReturnHome={() => navigate('/')}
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
        </>
      );
    }

    return (
      <InstitutionPortal
        user={authUser}
        institutionData={institutionData}
        onReturnHome={() => navigate('/')}
      />
    );
  }

  // Learner LMS classroom & catalog area
  if (currentPath.startsWith('/lms')) {
    if (!authUser) {
      return (
        <div className="min-h-screen bg-[#F8FAF7] flex flex-col items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#108A00] flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Sign In to AllahDeen LMS</h2>
            <p className="text-xs text-gray-600 mb-6 leading-relaxed">
              Please sign in to view your enrolled courses, watch video lessons, submit assignments, and earn accredited trade certificates.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => openAuthDialog('login')}
                className="w-full py-2.5 bg-[#108A00] text-white rounded-xl text-sm font-semibold hover:bg-[#0d6e00]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Return Home
              </button>
            </div>
          </div>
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
        </div>
      );
    }

    return (
      <LearnerLMSDashboard
        onReturnHome={() => navigate('/')}
      />
    );
  }

  // Regular marketplace / candidate layout
  return (
    <div className="min-h-screen bg-white text-[#17211B] flex flex-col">
      {/* 1. Sticky Navigation */}
      <Navigation
        user={authUser}
        isSignedIn={authUser !== null}
        isDashboard={isDashboardOpen}
        onOpenAuth={openAuthDialog}
        onToggleDashboard={toggleDashboard}
        onGoHome={() => {
          navigate('/');
          setIsDashboardOpen(false);
        }}
        onNavigate={(path) => {
          setIsDashboardOpen(false);
          navigate(path);
        }}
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

      <RoleSelectionModal
        open={isRoleSelectionOpen && Boolean(authUser)}
        onContinueAsJobSeeker={() => {
          if (authUser) {
            window.localStorage.setItem(`alladeen_role_prompt_seen_${authUser.id}`, '1');
          }
          setIsRoleSelectionOpen(false);
        }}
        onSelectRole={() => {
          if (authUser) {
            window.localStorage.setItem(`alladeen_role_prompt_seen_${authUser.id}`, '1');
          }
          setIsRoleSelectionOpen(false);
          setDashboardSection('profile-overview');
          setIsDashboardOpen(true);
          setTimeout(() => {
            document.getElementById('additional-roles')?.scrollIntoView({ behavior: 'smooth' });
          }, 250);
        }}
      />

      {isDashboardOpen && authUser ? (
        <JobSeekerDashboard
          user={authUser}
          initialSection={dashboardSection}
          onOpenWorkspace={(role) => navigate(role === 'training_institution' ? '/institution' : `/${role}`)}
        />
      ) : currentPath === '/jobs' || currentPath === '/talent' || currentPath === '/training' ? (
        <PublicDirectoryPage
          mode={currentPath === '/jobs' ? 'jobs' : currentPath === '/talent' ? 'talent' : 'training'}
          user={authUser}
          onOpenAuth={openAuthDialog}
          onOpenLms={() => navigate('/lms')}
        />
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

      {!isDashboardOpen && (
        /* 14. Clean Charcoal Footer */
        <Footer />
      )}
    </div>
  );
}

export default App;
