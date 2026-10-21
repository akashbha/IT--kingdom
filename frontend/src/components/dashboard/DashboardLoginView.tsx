import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '../common/BrandLogo';

declare global {
  interface Window {
    __itk_gsi_initialized?: boolean;
    __itk_gsi_callback?: (response: { credential?: string }) => void;
  }
}

export interface DashboardLoginViewProps {
  onGoogleLogin: (credential: string) => Promise<{ success: boolean; error?: string }>;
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
  onBackToSite,
  initialError = null,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [gsiInitialized, setGsiInitialized] = useState(false);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);
  const buttonRenderedRef = useRef(false);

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
    const rawClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const clientId = rawClientId ? String(rawClientId).trim().replace(/^[\"\']|[\"\']$/g, '') : '';
    if (!clientId || clientId === 'your-google-client-id') {
      setError('Google Client ID is not configured (missing valid VITE_GOOGLE_CLIENT_ID in environment).');
      return;
    }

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
        // Direct pass-through without browser decoding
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
      if (!window.google?.accounts?.id || !googleBtnContainerRef.current) return;

      try {
        // Guard initialize() so React double-effects or re-renders never call it more than once
        if (!window.__itk_gsi_initialized) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (res: { credential?: string }) => {
              if (window.__itk_gsi_callback) {
                window.__itk_gsi_callback(res);
              }
            },
            error_callback: (err: any) => {
              console.error('Google Identity Services error_callback:', err);
              if (isMounted) {
                const type = String(err?.type || err?.error || '').toLowerCase();
                if (type.includes('invalid_client')) {
                  setError(ERROR_DESCRIPTIONS['oauth_client_not_found']);
                } else if (type.includes('origin_mismatch')) {
                  setError(ERROR_DESCRIPTIONS['origin_mismatch']);
                } else if (type && ERROR_DESCRIPTIONS[type]) {
                  setError(ERROR_DESCRIPTIONS[type]);
                } else {
                  setError(`Google Sign-In error: ${err?.type || err?.error || 'Authentication error'}`);
                }
              }
            },
          });
          window.__itk_gsi_initialized = true;
        }

        // Render the button only once
        if (!buttonRenderedRef.current || googleBtnContainerRef.current.children.length === 0) {
          googleBtnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
            theme: 'filled_black',
            size: 'large',
            type: 'standard',
            text: 'signin_with',
            shape: 'pill',
            logo_alignment: 'left',
            width: 280,
          });
          buttonRenderedRef.current = true;
        }

        if (isMounted) {
          setGsiInitialized(true);
        }
      } catch (err) {
        console.error('GIS initialization error:', err);
        if (isMounted) {
          setError(ERROR_DESCRIPTIONS['oauth_client_not_found'] || 'Google Sign-In initialization failed.');
        }
      }
    };

    if (window.google?.accounts?.id) {
      setupGoogleButton();
    } else {
      const existingScript = document.getElementById('google-gsi-client');
      if (existingScript) {
        existingScript.addEventListener('load', setupGoogleButton);
      } else {
        const script = document.createElement('script');
        script.id = 'google-gsi-client';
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
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#071324] font-sans selection:bg-blue-500 selection:text-white">
      {/* Background Graphic Asset (Haikei Backdrop) */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-85"
        style={{ backgroundImage: `url('/assets/admin/login-backdrop.svg')` }}
      />

      {/* Ambient Gradient Mesh */}
      <div className="absolute inset-0 z-0 bg-radial-gradient from-blue-900/10 via-transparent to-black/60 pointer-events-none" />

      {/* Top Bar for Quick Return */}
      <div className="absolute top-6 left-6 z-10 flex items-center gap-3">
        {onBackToSite && (
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white bg-[#0b1c30]/80 hover:bg-[#132c4a] px-3.5 py-2 rounded-xl border border-slate-700/60 backdrop-blur-md transition-all cursor-pointer shadow-sm hover:border-slate-500"
          >
            <ArrowLeft className="size-3.5 text-blue-400" />
            <span>Return to Public Site</span>
          </button>
        )}
      </div>

      {/* Central Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[460px] bg-[#0b1c30]/95 border border-[#1b2d47] rounded-3xl p-7 sm:p-9 shadow-2xl backdrop-blur-xl shadow-black/80"
      >
        {/* Subtle Brand Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="mb-4">
            <BrandLogo variant="dark" size="login" animated={true} />
          </div>

          <h1 className="text-xl font-bold text-white tracking-tight">
            Admin sign-in
          </h1>
        </div>

        {/* Error Feedback Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-3.5 rounded-2xl bg-rose-950/60 border border-rose-600/40 text-rose-200 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="size-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </motion.div>
        )}

        {/* Google Identity Services Sign-In Only */}
        <div className="flex flex-col items-center justify-center space-y-4 my-4">
          <div className="text-center">
            <p className="text-xs text-slate-300 font-medium mb-1">
              Sign in with your Google account
            </p>
            <p className="text-[11px] text-slate-400">
              Only email addresses approved by the owner can open this dashboard
            </p>
          </div>

          {/* Google Button Container */}
          <div className="relative min-h-[48px] flex items-center justify-center w-full pt-2">
            {isLoading && (
              <div className="flex items-center justify-center gap-2.5 py-2.5 px-6 rounded-full bg-[#131314] border border-[#303134] text-white text-xs font-semibold shadow-md">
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
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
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
