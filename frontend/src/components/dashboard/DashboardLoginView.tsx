import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { adminCredentialLogin } from '../../services/sheetService';

declare global {
  interface Window {
    __itk_gsi_initialized?: boolean;
    __itk_gsi_callback?: (response: { credential?: string }) => void;
  }
}

export interface DashboardLoginViewProps {
  onGoogleLogin: (credential: string) => Promise<{ success: boolean; error?: string; email?: string }>;
  onCredentialLogin?: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  onBackToSite?: () => void;
  initialError?: string | null;
}

export const DashboardLoginView: React.FC<DashboardLoginViewProps> = ({
  onGoogleLogin,
  onCredentialLogin,
  onBackToSite,
  initialError = null,
}) => {
  const isRestrictedInitial = Boolean(
    initialError &&
      (initialError.includes('unauthorized') ||
        initialError.includes('restricted') ||
        initialError.includes('domain_not_allowed'))
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState<{ isRestricted: boolean; email?: string; message?: string } | null>(
    isRestrictedInitial ? { isRestricted: true, message: initialError || undefined } : null
  );
  const [gsiInitialized, setGsiInitialized] = useState(false);
  const [showPasswordFallback, setShowPasswordFallback] = useState(false);
  const [email, setEmail] = useState('itkingdom.support.in@gmail.com');
  const [password, setPassword] = useState('');
  const [isSubmittingCredentials, setIsSubmittingCredentials] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(
    !isRestrictedInitial && initialError
      ? initialError === 'session_expired'
        ? 'Your session has expired. Please sign in again with your authorized administrator account.'
        : initialError
      : null
  );

  const googleBtnContainerRef = useRef<HTMLDivElement>(null);
  const buttonRenderedRef = useRef(false);

  // Initialize Google Identity Services
  useEffect(() => {
    const defaultClientId = '249391218695-d5d0rasj7hus822qpd5tcm20l2uobmdi.apps.googleusercontent.com';
    const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || defaultClientId;
    const clientId = rawClientId ? String(rawClientId).trim().replace(/^[\"\']|[\"\']$/g, '') : defaultClientId;

    let isMounted = true;

    window.__itk_gsi_callback = async (response: { credential?: string }) => {
      if (isMounted) {
        setErrorState(null);
        setGeneralError(null);
      }
      if (!response?.credential) {
        if (isMounted) setGeneralError('No credential returned from Google Identity Services.');
        return;
      }
      if (isMounted) {
        setIsLoading(true);
      }
      try {
        // Extract email if possible from token payload for calm error screen
        let tokenEmail: string | undefined;
        try {
          const parts = response.credential.split('.');
          if (parts.length === 3) {
            const parsed = JSON.parse(atob(parts[1]));
            tokenEmail = parsed.email;
          }
        } catch {}

        const res = await onGoogleLogin(response.credential);
        if (!res.success && isMounted) {
          const attempted = res.email || tokenEmail || 'selected';
          const isAllowedAdmin = attempted.toLowerCase().trim() === 'itkingdom.support.in@gmail.com';

          if (isAllowedAdmin) {
            setGeneralError(
              res.error && res.error !== 'not_allowed'
                ? `Sign-In Notice: ${res.error}. You can also use Emergency Password Access below.`
                : 'Session authorization could not be completed. You can use Emergency Password Access below.'
            );
            setShowPasswordFallback(true);
          } else {
            setErrorState({
              isRestricted: true,
              email: attempted,
              message: `The Google account ${attempted} is not authorised to access the IT Kingdom admin dashboard. Please sign in with the designated administrator account.`,
            });
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setGeneralError('Google Sign-In connection issue. You can use Emergency Password Access below.');
          setShowPasswordFallback(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    const setupGoogleButton = () => {
      if (typeof window.google === 'undefined' || !window.google.accounts?.id) {
        return;
      }

      try {
        if (!window.__itk_gsi_initialized || (window as any).__itk_current_client_id !== clientId) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (resp: any) => {
              if (typeof window.__itk_gsi_callback === 'function') {
                window.__itk_gsi_callback(resp);
              }
            },
            error_callback: (err: any) => {
              console.warn('[GIS Error Callback]:', err);
              if (isMounted) {
                setGeneralError(
                  err?.type
                    ? `Google Sign-In notice: ${err.type}. You can use Emergency Password Access below.`
                    : 'Google Sign-In notice: You can use Emergency Password Access below.'
                );
                setShowPasswordFallback(true);
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          window.__itk_gsi_initialized = true;
          (window as any).__itk_current_client_id = clientId;
        }

        if (googleBtnContainerRef.current && !buttonRenderedRef.current) {
          googleBtnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
            type: 'standard',
            theme: 'filled_blue',
            size: 'large',
            text: 'signin_with',
            shape: 'pill',
            logo_alignment: 'left',
            width: 280,
          });
          buttonRenderedRef.current = true;
          if (isMounted) setGsiInitialized(true);
        }
      } catch (e: any) {
        console.warn('GSI Render Warning:', e);
      }
    };

    if (window.google?.accounts?.id) {
      setupGoogleButton();
    } else {
      const existingScript = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          if (isMounted) setupGoogleButton();
        });
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          if (isMounted) setupGoogleButton();
        };
        script.onerror = () => {
          if (isMounted) setGeneralError('Google Sign-In library failed to load.');
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [onGoogleLogin]);

  const handleResetError = () => {
    setErrorState(null);
    setGeneralError(null);
    buttonRenderedRef.current = false;
    setTimeout(() => {
      if (googleBtnContainerRef.current && window.google?.accounts?.id) {
        googleBtnContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
          type: 'standard',
          theme: 'filled_blue',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          logo_alignment: 'left',
          width: 280,
        });
        buttonRenderedRef.current = true;
      }
    }, 50);
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setGeneralError('Please enter both email and password.');
      return;
    }
    setGeneralError(null);
    setIsSubmittingCredentials(true);
    try {
      if (onCredentialLogin) {
        const res = await onCredentialLogin(email, password);
        if (!res.success) {
          setErrorState({
            isRestricted: true,
            email: email,
            message: res.error || 'Access Restricted. Invalid administrator credentials.',
          });
        }
      } else {
        const res = await adminCredentialLogin(email, password);
        if (res.ok && res.session) {
          sessionStorage.setItem('itk_admin_session', res.session);
          sessionStorage.setItem('itk_admin_email', res.email || email);
          sessionStorage.setItem('itk_admin_name', res.name || 'Admin');
          window.location.reload();
        } else {
          setErrorState({
            isRestricted: true,
            email: email,
            message: res.details || res.error || 'Access Restricted. Invalid administrator credentials.',
          });
        }
      }
    } catch {
      setErrorState({
        isRestricted: true,
        email: email,
        message: 'Access Restricted. Invalid administrator credentials.',
      });
    } finally {
      setIsSubmittingCredentials(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#F7F5F2] dark:bg-[#11181E] font-sans selection:bg-[#C49A4A]/30 selection:text-[#11181E] transition-colors duration-200">
      {/* Background Graphic Asset */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-20 dark:opacity-40 transition-opacity"
        style={{ backgroundImage: `url('/assets/admin/login-backdrop.svg')` }}
      />

      {/* Top Bar for Quick Return & Theme Toggle */}
      <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
        {onBackToSite ? (
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 text-xs font-semibold text-[#3D4F5F] hover:text-[#1A2B3C] dark:text-slate-300 dark:hover:text-white bg-white/80 dark:bg-[#1A2B3C]/80 px-4 py-2 rounded-xl border border-[#E5E1DA] dark:border-slate-700 backdrop-blur-md transition-all cursor-pointer shadow-xs"
          >
            <ArrowLeft className="size-3.5 text-[#C49A4A]" />
            <span>Return to Public Site</span>
          </button>
        ) : <div />}

        <ThemeToggle variant="button" size="md" />
      </div>

      {/* Central Container */}
      <div className="relative z-10 w-full max-w-[460px]">
        {/* STATE 2: Error Panel (Access Restricted) */}
        {errorState?.isRestricted ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="bg-white dark:bg-[#1A2B3C] border border-[#E5E1DA] dark:border-slate-700 rounded-3xl p-8 sm:p-10 shadow-xl text-center space-y-6"
          >
            <div className="size-16 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center mx-auto border border-rose-200 dark:border-rose-900/60">
              <ShieldAlert className="size-8 text-rose-600 dark:text-rose-400" />
            </div>

            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-950/80 px-3 py-1 rounded-full border border-rose-300 dark:border-rose-800">
                Security Policy Enforcement
              </span>
              <h2 className="font-serif text-2xl font-bold text-rose-600 dark:text-rose-400">
                Access Restricted: itkingdom.support.in@gmail.com only.
              </h2>
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-300 leading-relaxed font-sans bg-rose-50 dark:bg-rose-950/60 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60">
                Access Restricted: itkingdom.support.in@gmail.com only.
              </p>
              <p className="text-xs text-[#6B7A88] dark:text-slate-400 font-sans">
                {errorState.email ? `Attempted account: ${errorState.email}. ` : ''}Please sign in with the authorized Google administrator account.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetError}
                className="w-full py-3 px-6 rounded-xl bg-[#1A2B3C] hover:bg-[#0D1620] dark:bg-[#C49A4A] dark:hover:bg-[#B38938] text-white dark:text-[#1A2B3C] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="size-4" />
                <span>Try a different account</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* STATE 1: Default Login Screen (Google Sign-In Only) */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="bg-white/95 dark:bg-[#1A2B3C]/95 border border-[#E5E1DA] dark:border-slate-700/80 rounded-3xl p-8 sm:p-10 shadow-xl backdrop-blur-md"
          >
            {/* Header Lockup */}
            <div className="text-center mb-8 flex flex-col items-center">
              <div className="mb-4">
                <BrandLogo variant="auto" size="login" animated={false} />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-[#1A2B3C] dark:text-[#F7F5F2] bg-[#1A2B3C]/5 dark:bg-white/10 mb-2 border border-[#E5E1DA] dark:border-slate-700">
                <ShieldCheck className="size-3.5 text-[#C49A4A]" />
                <span>Authorised Personnel Only</span>
              </div>

              <h1 className="font-serif text-2xl font-bold text-[#11181E] dark:text-white tracking-tight">
                Admin Portal
              </h1>
              <p className="text-xs text-[#6B7A88] dark:text-slate-400 mt-1.5 font-sans">
                IT Kingdom Bengaluru — Single Sign-On
              </p>
            </div>

            {generalError && (
              <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="size-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{generalError}</div>
              </div>
            )}

            {/* Google Sign-In Primary Action */}
            <div className="flex flex-col items-center justify-center space-y-4 py-2">
              <div className="relative min-h-[48px] flex items-center justify-center w-full">
                {isLoading && (
                  <div className="flex items-center justify-center gap-2.5 py-3 px-6 rounded-full bg-[#1A2B3C] text-white text-xs font-semibold shadow-md">
                    <Loader2 className="size-4 animate-spin text-[#C49A4A]" />
                    <span>Verifying Google Administrator Identity...</span>
                  </div>
                )}
                <div
                  ref={googleBtnContainerRef}
                  onMouseDownCapture={() => setGeneralError(null)}
                  onClickCapture={() => setGeneralError(null)}
                  className={`flex items-center justify-center w-full min-h-[44px] ${isLoading ? 'hidden' : ''}`}
                />
              </div>

              {!gsiInitialized && !isLoading && !generalError && (
                <div className="flex items-center gap-2 text-xs text-[#6B7A88] mt-2 font-sans">
                  <Loader2 className="size-3.5 animate-spin text-[#C49A4A]" />
                  <span>Connecting to Google Identity Services...</span>
                </div>
              )}
            </div>

            {/* Emergency Maintenance Toggle */}
            <div className="mt-8 pt-4 border-t border-[#E5E1DA] dark:border-slate-800 text-center">
              {!showPasswordFallback ? (
                <button
                  type="button"
                  onClick={() => setShowPasswordFallback(true)}
                  className="text-[11px] text-[#6B7A88] hover:text-[#1A2B3C] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Emergency Password Access
                </button>
              ) : (
                <form onSubmit={handleCredentialSubmit} className="space-y-3 pt-2 text-left">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D4F5F] dark:text-slate-300 mb-1">
                      Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full pl-9 pr-3 py-2 bg-[#F7F5F2] dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 rounded-xl text-xs text-[#11181E] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#C49A4A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#3D4F5F] dark:text-slate-300 mb-1">
                      Admin Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className="w-full pl-9 pr-3 py-2 bg-[#F7F5F2] dark:bg-slate-800 border border-[#E5E1DA] dark:border-slate-700 rounded-xl text-xs text-[#11181E] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#C49A4A]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingCredentials}
                    className="w-full py-2 px-4 bg-[#1A2B3C] hover:bg-[#0D1620] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
                  >
                    {isSubmittingCredentials ? <Loader2 className="size-3.5 animate-spin" /> : <span>Sign In</span>}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DashboardLoginView;
