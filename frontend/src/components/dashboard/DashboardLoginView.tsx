import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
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
  onGoogleLogin: (credential: string) => Promise<{ success: boolean; error?: string }>;
  onCredentialLogin?: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  onBackToSite?: () => void;
  initialError?: string | null;
}

const ERROR_DESCRIPTIONS: Record<string, string> = {
  not_allowed: 'Access denied. Your Google account is not on the authorized administrator list (itkingdom.support.in@gmail.com).',
  unauthorized: 'Authentication failed. Google ID token was rejected by the server.',
  audience_mismatch: 'Configuration error: Google Client ID in backend Script Properties does not match frontend Client ID.',
  token_expired: 'Your Google sign-in token has expired. Please sign in again.',
  email_unverified: 'Your Google account email address is not verified by Google.',
  invalid_issuer: 'Invalid token issuer. Authentication rejected for security.',
  admin_off: 'Admin access is currently disabled. Please configure GOOGLE_CLIENT_ID and ADMIN_EMAILS in Apps Script Script Properties.',
  google_off: 'Google Sign-In is not enabled on this backend. Please configure GOOGLE_CLIENT_ID and ADMIN_EMAILS in Apps Script.',
  backend_url_missing: 'Backend Web App URL is not configured. Please set a valid VITE_SHEET_URL in your environment.',
  backend_unreachable: 'Unable to reach the Google Apps Script backend. Please check your internet connection or verify the Web App deployment.',
  backend_http_error: 'The backend Web App returned an HTTP error. Please ensure the Google Apps Script Web App is deployed to "Anyone".',
  malformed_response: 'Invalid response from Google Apps Script. Please verify the deployed Web App script.',
  google_unreachable: 'Google token verification service (oauth2.googleapis.com) was unreachable from Google Apps Script. Please verify external request permissions.',
  locked: 'Too many sign-in attempts. Security lock in effect. Please wait an hour before trying again.',
  session_expired: 'Your administrative session has expired. Please sign in again.',
  oauth_client_not_found: 'Google OAuth Client ID was not found (Error 401: invalid_client). Please check Google Cloud Console credentials.',
  origin_mismatch: 'Origin mismatch (Error 400: origin_mismatch). Please add this URL to Authorized JavaScript Origins in Google Cloud Console.',
  gsi_load_error: 'Google Sign-In library failed to load. Please check your connection or disable ad-blockers for this page.',
  bad_request: 'Invalid login request format.',
};

export const DashboardLoginView: React.FC<DashboardLoginViewProps> = ({
  onGoogleLogin,
  onCredentialLogin,
  onBackToSite,
  initialError = null,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [gsiInitialized, setGsiInitialized] = useState(false);
  const [email, setEmail] = useState('itkingdom.support.in@gmail.com');
  const [password, setPassword] = useState('');
  const [isSubmittingCredentials, setIsSubmittingCredentials] = useState(false);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);
  const buttonRenderedRef = useRef(false);

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError(null);
    setIsSubmittingCredentials(true);
    try {
      if (onCredentialLogin) {
        const res = await onCredentialLogin(email, password);
        if (!res.success) {
          setError(res.error || 'Invalid administrator credentials');
        }
      } else {
        const res = await adminCredentialLogin(email, password);
        if (res.ok && res.session) {
          sessionStorage.setItem('itk_admin_session', res.session);
          sessionStorage.setItem('itk_admin_email', res.email || email);
          sessionStorage.setItem('itk_admin_name', res.name || 'Admin');
          window.location.reload();
        } else {
          setError(res.error || 'Invalid administrator credentials');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to authenticate');
    } finally {
      setIsSubmittingCredentials(false);
    }
  };

  // Sync initial error if provided
  useEffect(() => {
    if (initialError) {
      setError(ERROR_DESCRIPTIONS[initialError] || initialError);
    }
  }, [initialError]);

  // Clear error when user focuses/clicks on the Google sign-in button iframe
  useEffect(() => {
    const handleWindowBlur = () => {
      if (
        googleBtnContainerRef.current &&
        (document.activeElement === googleBtnContainerRef.current ||
          googleBtnContainerRef.current.contains(document.activeElement))
      ) {
        setError(null);
      }
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  // Initialize Google Identity Services
  useEffect(() => {
    const defaultClientId = '645058859914-r1nbuclop92qh0pqs98nmrv4a43uq0bq.apps.googleusercontent.com';
    const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || defaultClientId;
    const clientId = rawClientId ? String(rawClientId).trim().replace(/^[\"\']|[\"\']$/g, '') : defaultClientId;

    let isMounted = true;

    // Direct callback handler that always accesses latest props and clears error immediately
    window.__itk_gsi_callback = async (response: { credential?: string }) => {
      if (isMounted) {
        setError(null);
      }
      if (!response?.credential) {
        if (isMounted) setError('No credential returned from Google Identity Services.');
        return;
      }
      if (isMounted) {
        setIsLoading(true);
      }
      try {
        const res = await onGoogleLogin(response.credential);
        if (!res.success && isMounted) {
          const errKey = res.error || 'unauthorized';
          setError(ERROR_DESCRIPTIONS[errKey] || errKey);
        }
      } catch (err: any) {
        if (isMounted) {
          const errKey = err?.message || 'backend_unreachable';
          setError(ERROR_DESCRIPTIONS[errKey] || errKey);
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
        if (!window.__itk_gsi_initialized) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (resp: any) => {
              if (typeof window.__itk_gsi_callback === 'function') {
                window.__itk_gsi_callback(resp);
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          window.__itk_gsi_initialized = true;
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
          if (isMounted) setError(ERROR_DESCRIPTIONS['gsi_load_error']);
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [onGoogleLogin]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-slate-100 dark:bg-[#071324] font-sans selection:bg-blue-500 selection:text-white transition-colors duration-200">
      {/* Background Graphic Asset */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-40 dark:opacity-85 transition-opacity"
        style={{ backgroundImage: `url('/assets/admin/login-backdrop.svg')` }}
      />

      {/* Ambient Gradient Mesh */}
      <div className="absolute inset-0 z-0 bg-radial-gradient from-blue-500/10 dark:from-blue-900/10 via-transparent to-transparent dark:to-black/60 pointer-events-none" />

      {/* Top Bar for Quick Return & Theme Toggle */}
      <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
        {onBackToSite ? (
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-white/85 hover:bg-white dark:bg-[#0b1c30]/80 dark:hover:bg-[#132c4a] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/60 backdrop-blur-md transition-all cursor-pointer shadow-xs hover:border-slate-400 dark:hover:border-slate-500"
          >
            <ArrowLeft className="size-3.5 text-[#0059bb] dark:text-blue-400" />
            <span>Return to Public Site</span>
          </button>
        ) : <div />}

        <ThemeToggle variant="button" size="md" />
      </div>

      {/* Central Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[460px] bg-white/95 dark:bg-[#0b1c30]/95 border border-slate-200/90 dark:border-[#1b2d47] rounded-3xl p-7 sm:p-9 shadow-2xl backdrop-blur-xl dark:shadow-black/80 transition-colors"
      >
        {/* Subtle Brand Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="mb-4">
            <BrandLogo variant="auto" size="login" animated={true} />
          </div>

          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Control Hub Sign-In
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Authorized Owner & Service Administrator Portal
          </p>
        </div>

        {/* Error Feedback Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-600/40 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="size-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </motion.div>
        )}

        {/* Direct Administrator Credentials Form */}
        <form onSubmit={handleCredentialSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Admin Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="itkingdom.support.in@gmail.com"
                required
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-[#13233a] border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Admin Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-[#13233a] border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmittingCredentials}
            className="w-full py-2.5 px-4 bg-[#0059bb] hover:bg-[#004493] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
          >
            {isSubmittingCredentials ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Authenticating Administrator...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" />
                <span>Sign In with Password</span>
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
          <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-slate-400">Or sign in with Google</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-700" />
        </div>

        {/* Google Identity Services Sign-In */}
        <div className="flex flex-col items-center justify-center space-y-3">

          {/* Google Button Container */}
          <div className="relative min-h-[48px] flex items-center justify-center w-full pt-2">
            {isLoading && (
              <div className="flex items-center justify-center gap-2.5 py-2.5 px-6 rounded-full bg-slate-900 dark:bg-[#131314] border border-slate-700 dark:border-[#303134] text-white text-xs font-semibold shadow-md">
                <Loader2 className="size-4 animate-spin text-blue-400" />
                <span>Verifying credentials with Google Apps Script...</span>
              </div>
            )}
            <div
              ref={googleBtnContainerRef}
              onMouseDownCapture={() => setError(null)}
              onClickCapture={() => setError(null)}
              className={`flex items-center justify-center w-full min-h-[44px] ${isLoading ? 'hidden' : ''}`}
            />
          </div>

          {!gsiInitialized && !isLoading && !error && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-2">
              <Loader2 className="size-3.5 animate-spin text-slate-400" />
              <span>Connecting to Google Identity Services...</span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardLoginView;
