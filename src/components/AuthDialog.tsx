import { useEffect, useRef, useState, type FormEvent, type MouseEvent as ReactMouseEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { ArrowLeft, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export type AuthDialogMode = 'login' | 'signup' | 'update-password';
type DialogView = AuthDialogMode | 'reset' | 'confirmation' | 'dashboard';

type AuthDialogProps = {
  open: boolean;
  initialMode: AuthDialogMode;
  user: User | null;
  initialError: string | null;
  onClose: () => void;
  onOpenDashboard: () => void;
};

const inputClassName =
  'mt-1.5 w-full rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-3 text-sm text-[#17211B] placeholder:text-[#89948C] focus:border-[#108A00] focus:outline-none focus:ring-2 focus:ring-[#108A00]/20';
const buttonClassName =
  'inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#108A00] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B6B00] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';
const linkButtonClassName =
  'font-medium text-[#108A00] underline-offset-4 hover:text-[#0B6B00] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]';

export default function AuthDialog({
  open,
  initialMode,
  user,
  initialError,
  onClose,
  onOpenDashboard,
}: AuthDialogProps) {
  const [view, setView] = useState<DialogView>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [dismissInitialError, setDismissInitialError] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement;
    dialogRef.current?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]',
      );
      if (focusableElements.length === 0) return;
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [onClose, open]);

  if (!open) return null;

  const currentView: DialogView =
    user && (view === 'login' || view === 'signup') ? 'dashboard' : view;
  const visibleError = errorMessage ?? (dismissInitialError ? null : initialError);

  const switchView = (nextView: DialogView) => {
    setView(nextView);
    setErrorMessage(null);
    setDismissInitialError(true);
    setSuccessMessage(null);
    setPassword('');
    setPasswordConfirmation('');
  };

  const showError = (error: unknown) => {
    setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setDismissInitialError(true);
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${window.location.pathname}`,
        },
      });
      if (error) throw error;
    } catch (error: unknown) {
      showError(error);
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setDismissInitialError(true);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const normalizedEmail = email.trim();

      if (view === 'signup') {
        if (!fullName.trim()) {
          setErrorMessage('Please enter your full name.');
          return;
        }
      }

      if (view === 'signup' || view === 'update-password') {
        if (password.length < 8) {
          setErrorMessage('Use a password with at least 8 characters.');
          return;
        }
        if (password !== passwordConfirmation) {
          setErrorMessage('The passwords do not match.');
          return;
        }
      }

      if (view === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;
        setView('dashboard');
        setSuccessMessage('You are signed in.');
      } else if (view === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (error) throw error;
        if (data.session) {
          setView('dashboard');
          setSuccessMessage('Your account has been created and you are signed in.');
        } else {
          setView('confirmation');
          setSuccessMessage(null);
        }
      } else if (view === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setSuccessMessage(
          'If an account exists for this email, we have sent a password reset link. Follow the link to choose a new password.',
        );
      } else if (view === 'update-password') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setView('dashboard');
        setSuccessMessage('Your password has been updated.');
      }
    } catch (error) {
      showError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      onClose();
    } catch (error) {
      showError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackdropClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const heading =
    currentView === 'login' ? 'Welcome back' :
    currentView === 'signup' ? 'Create your account' :
    currentView === 'reset' ? 'Reset your password' :
    currentView === 'update-password' ? 'Choose a new password' :
    currentView === 'confirmation' ? 'Confirm your email' :
    'Your AllahDeen Global account';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17211B]/55 px-4 py-8 backdrop-blur-sm"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-dialog-title"
        tabIndex={-1}
        className="relative my-auto w-full max-w-md rounded-3xl border border-[#DCE5DA] bg-white p-6 shadow-2xl outline-none sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Close authentication dialog"
          className="absolute right-4 top-4 rounded-full p-2 text-[#526057] transition-colors hover:bg-[#EFF8EC] hover:text-[#17211B] disabled:opacity-50"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="mb-6 pr-8">
          {currentView !== 'dashboard' && currentView !== 'confirmation' && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#108A00]">
              AllahDeen Global
            </p>
          )}
          <h2 id="auth-dialog-title" className="text-2xl font-semibold tracking-tight text-[#17211B]">
            {heading}
          </h2>
        </div>

        {visibleError && (
          <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {visibleError}
          </p>
        )}
        {successMessage && (
          <p role="status" className="mb-4 rounded-xl border border-[#BBDDB3] bg-[#EFF8EC] px-4 py-3 text-sm text-[#24551C]">
            {successMessage}
          </p>
        )}

        {(currentView === 'login' || currentView === 'signup') && (
          <div className="mb-5">
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={isLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-[#DCE5DA] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F7F9F7] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </button>

            <div className="relative my-5 flex items-center">
              <div className="flex-grow border-t border-[#E8EEE6]" />
              <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-[#89948C]">
                or with email
              </span>
              <div className="flex-grow border-t border-[#E8EEE6]" />
            </div>
          </div>
        )}

        {(currentView === 'login' || currentView === 'signup' || currentView === 'reset' || currentView === 'update-password') && (
          <form onSubmit={handleSubmit} className="space-y-4" aria-busy={isLoading}>
            {currentView === 'signup' && (
              <div>
                <label htmlFor="auth-full-name" className="text-sm font-medium text-[#17211B]">Full name</label>
                <input
                  id="auth-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Enter your full name"
                  className={inputClassName}
                  autoFocus
                />
              </div>
            )}

            {currentView !== 'update-password' && (
              <div>
                <label htmlFor="auth-email" className="text-sm font-medium text-[#17211B]">Email address</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClassName}
                  autoFocus
                />
              </div>
            )}

            {currentView !== 'reset' && (
              <>
                <div>
                  <label htmlFor="auth-password" className="text-sm font-medium text-[#17211B]">
                    {currentView === 'update-password' ? 'New password' : 'Password'}
                  </label>
                  <input
                    id="auth-password"
                    name="password"
                    type="password"
                    autoComplete={currentView === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={currentView === 'login' ? 1 : 8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClassName}
                    autoFocus={currentView === 'update-password'}
                  />
                </div>
                {(currentView === 'signup' || currentView === 'update-password') && (
                  <div>
                    <label htmlFor="auth-password-confirmation" className="text-sm font-medium text-[#17211B]">
                      Confirm password
                    </label>
                    <input
                      id="auth-password-confirmation"
                      name="passwordConfirmation"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={passwordConfirmation}
                      onChange={(event) => setPasswordConfirmation(event.target.value)}
                      className={inputClassName}
                    />
                  </div>
                )}
              </>
            )}

            <button type="submit" disabled={isLoading} className={buttonClassName}>
              {isLoading
                ? 'Please wait…'
                : currentView === 'login'
                  ? 'Log In'
                  : currentView === 'signup'
                    ? 'Create account'
                    : currentView === 'reset'
                      ? 'Send reset link'
                      : 'Update password'}
            </button>
          </form>
        )}

        {currentView === 'login' && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <button type="button" onClick={() => switchView('reset')} className={linkButtonClassName}>
              Forgot password?
            </button>
            <p className="text-[#526057]">
              New here?{' '}
              <button type="button" onClick={() => switchView('signup')} className={linkButtonClassName}>
                Sign up
              </button>
            </p>
          </div>
        )}

        {currentView === 'signup' && (
          <p className="mt-5 text-center text-sm text-[#526057]">
            Already have an account?{' '}
            <button type="button" onClick={() => switchView('login')} className={linkButtonClassName}>
              Log in
            </button>
          </p>
        )}

        {currentView === 'reset' && (
          <button type="button" onClick={() => switchView('login')} className={`${linkButtonClassName} mt-5 inline-flex items-center gap-1`}>
            <ArrowLeft size={15} aria-hidden="true" /> Back to log in
          </button>
        )}

        {currentView === 'confirmation' && (
          <div className="space-y-5">
            <p className="text-sm leading-6 text-[#526057]">
              We created your account. Check your inbox for a confirmation link before logging in.
            </p>
            <button type="button" onClick={() => switchView('login')} className={buttonClassName}>
              Return to Log In
            </button>
          </div>
        )}

        {currentView === 'update-password' && (
          <p className="mt-5 text-xs leading-5 text-[#526057]">
            Open this page using the password reset link sent to your email.
          </p>
        )}

        {currentView === 'dashboard' && user && (
          <div>
            <p className="mb-5 text-sm leading-6 text-[#526057]">
              Signed in as <span className="font-medium text-[#17211B]">{user.email}</span>.
            </p>
            <div className="rounded-2xl border border-[#DCE5DA] bg-[#F7F9F7] p-4">
              <p className="font-semibold text-[#17211B]">Your Job Seeker account is ready</p>
              <p className="mt-1 text-sm leading-5 text-[#526057]">
                Build your profile, add your documents, and track their review status.
              </p>
            </div>
            <button type="button" onClick={onOpenDashboard} className={`${buttonClassName} mt-5`}>
              Open Job Seeker Dashboard
            </button>
            <button type="button" onClick={handleSignOut} disabled={isLoading} className={`${buttonClassName} mt-6`}>
              {isLoading ? 'Signing out…' : 'Log Out'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
