import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  CreditCard,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Save,
  Check,
  Copy,
  ExternalLink,
  HelpCircle,
  KeyRound,
  Radio,
  Sliders,
  Sparkles,
  Receipt,
  Clock,
  Send,
  Zap,
} from 'lucide-react';
import {
  adminGetPaymentSettings,
  adminSavePaymentSettings,
  adminValidatePaymentSettings,
  adminListPayments,
  getSheetUrl,
  type PaymentGatewaySettings,
  type AdminPaymentRecord,
} from '../../services/sheetService';
import { Dialog, DialogHeader } from '../ui/dialog';
import { Button } from '../ui/button';

interface RazorpaySettingsSectionProps {
  sessionToken: string;
  onErrorBanner?: (msg: string) => void;
  onSuccessBanner?: (msg: string) => void;
}

export const RazorpaySettingsSection: React.FC<RazorpaySettingsSectionProps> = ({
  sessionToken,
  onErrorBanner,
  onSuccessBanner,
}) => {
  // Loading & Data States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [loadingPayments, setLoadingPayments] = useState(false);

  // Gateway Settings State
  const [enabled, setEnabled] = useState(false);
  const [env, setEnv] = useState<'test' | 'live'>('test');
  const [currency, setCurrency] = useState('INR');

  // Credentials
  const [testKeyId, setTestKeyId] = useState('');
  const [testKeySecret, setTestKeySecret] = useState('');
  const [hasTestKeySecret, setHasTestKeySecret] = useState(false);
  const [testWebhookSecret, setTestWebhookSecret] = useState('');
  const [hasTestWebhookSecret, setHasTestWebhookSecret] = useState(false);

  const [liveKeyId, setLiveKeyId] = useState('');
  const [liveKeySecret, setLiveKeySecret] = useState('');
  const [hasLiveKeySecret, setHasLiveKeySecret] = useState(false);
  const [liveWebhookSecret, setLiveWebhookSecret] = useState('');
  const [hasLiveWebhookSecret, setHasLiveWebhookSecret] = useState(false);

  // Validation & Audit States
  const [isValidated, setIsValidated] = useState(false);
  const [lastValidatedAt, setLastValidatedAt] = useState<string>('');
  const [validationMessage, setValidationMessage] = useState<string>('');

  // UI States
  const [showTestSecret, setShowTestSecret] = useState(false);
  const [showLiveSecret, setShowLiveSecret] = useState(false);
  const [showTestWebhook, setShowTestWebhook] = useState(false);
  const [showLiveWebhook, setShowLiveWebhook] = useState(false);
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false);

  // Feedback Messages
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    text: string;
  } | null>(null);

  // Explicit Live Confirmation Dialog State
  const [showLiveConfirmModal, setShowLiveConfirmModal] = useState(false);
  const [pendingEnvChange, setPendingEnvChange] = useState<'live' | null>(null);

  // Payments List
  const [recentPayments, setRecentPayments] = useState<AdminPaymentRecord[]>([]);

  // Load Settings from Backend
  const loadSettings = useCallback(async () => {
    if (!sessionToken) return;
    setLoading(true);
    setStatusMessage(null);

    try {
      const res = await adminGetPaymentSettings(sessionToken);
      if (res.ok && res.settings) {
        const s = res.settings;
        setEnabled(Boolean(s.enabled));
        setEnv(s.env === 'live' ? 'live' : 'test');
        setCurrency(s.currency || 'INR');

        setTestKeyId(s.testKeyId || '');
        setHasTestKeySecret(Boolean(s.hasTestKeySecret));
        setHasTestWebhookSecret(Boolean(s.hasTestWebhookSecret));

        setLiveKeyId(s.liveKeyId || '');
        setHasLiveKeySecret(Boolean(s.hasLiveKeySecret));
        setHasLiveWebhookSecret(Boolean(s.hasLiveWebhookSecret));

        setIsValidated(Boolean(s.isValidated));
        setLastValidatedAt(s.lastValidatedAt || '');
        setValidationMessage(s.validationMessage || '');
      } else {
        setStatusMessage({
          type: 'error',
          text: `Failed to load payment settings: ${res.error || 'Server error'}`,
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Network error fetching payment configuration.',
      });
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  // Load Recent Transactions from Payments Sheet
  const loadRecentPayments = useCallback(async () => {
    if (!sessionToken) return;
    setLoadingPayments(true);
    try {
      const res = await adminListPayments(sessionToken);
      if (res.ok && res.payments) {
        setRecentPayments(res.payments);
      }
    } catch (e) {
      console.warn('Could not fetch recent payments:', e);
    } finally {
      setLoadingPayments(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    loadSettings();
    loadRecentPayments();
  }, [loadSettings, loadRecentPayments]);

  // Handle environment switch with mandatory safety modal when switching to live
  const handleSelectEnv = (targetEnv: 'test' | 'live') => {
    if (targetEnv === 'live' && env !== 'live') {
      setPendingEnvChange('live');
      setShowLiveConfirmModal(true);
      return;
    }
    setEnv(targetEnv);
  };

  const confirmSwitchToLive = () => {
    setEnv('live');
    setShowLiveConfirmModal(false);
    setPendingEnvChange(null);
  };

  const cancelSwitchToLive = () => {
    setShowLiveConfirmModal(false);
    setPendingEnvChange(null);
  };

  // Save Settings to Backend
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sessionToken) return;

    setSaving(true);
    setStatusMessage(null);

    try {
      const payload: any = {
        enabled,
        env,
        currency,
        testKeyId: testKeyId.trim(),
        liveKeyId: liveKeyId.trim(),
      };

      // Only send secret fields if user actually entered something (never send blank to erase)
      if (testKeySecret.trim()) {
        payload.testKeySecret = testKeySecret.trim();
      }
      if (testWebhookSecret.trim()) {
        payload.testWebhookSecret = testWebhookSecret.trim();
      }
      if (liveKeySecret.trim()) {
        payload.liveKeySecret = liveKeySecret.trim();
      }
      if (liveWebhookSecret.trim()) {
        payload.liveWebhookSecret = liveWebhookSecret.trim();
      }

      const res = await adminSavePaymentSettings(sessionToken, payload, env === 'live');

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: 'Payment gateway configuration saved securely! Credentials updated in server properties.',
        });
        if (onSuccessBanner) {
          onSuccessBanner('Razorpay configuration updated successfully.');
        }

        // Clear local secret input fields after save for security (preserve masked indicators)
        if (testKeySecret.trim()) setHasTestKeySecret(true);
        if (testWebhookSecret.trim()) setHasTestWebhookSecret(true);
        if (liveKeySecret.trim()) setHasLiveKeySecret(true);
        if (liveWebhookSecret.trim()) setHasLiveWebhookSecret(true);

        setTestKeySecret('');
        setTestWebhookSecret('');
        setLiveKeySecret('');
        setLiveWebhookSecret('');

        // Reload to sync state
        loadSettings();
      } else {
        const msg = res.error === 'live_confirmation_required'
          ? 'Switching to Live Mode requires explicit confirmation.'
          : `Save failed: ${res.error || 'Server error'}`;
        setStatusMessage({ type: 'error', text: msg });
        if (onErrorBanner) onErrorBanner(msg);
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Network error saving payment settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Safe Non-Chargeable Validation Check
  const handleValidate = async () => {
    if (!sessionToken) return;

    setValidating(true);
    setStatusMessage(null);

    try {
      const res = await adminValidatePaymentSettings(sessionToken, env);
      if (res.ok && res.valid) {
        setIsValidated(true);
        setStatusMessage({
          type: 'success',
          text: res.message || `Razorpay ${env.toUpperCase()} API verified successfully! Authentication test HTTP 200.`,
        });
        if (onSuccessBanner) {
          onSuccessBanner(`Razorpay ${env.toUpperCase()} credentials validated.`);
        }
        loadSettings();
      } else {
        setIsValidated(false);
        setStatusMessage({
          type: 'error',
          text: res.message || `Validation failed for ${env.toUpperCase()} credentials (${res.error}).`,
        });
        if (onErrorBanner) {
          onErrorBanner(`Razorpay validation failed: ${res.message || res.error}`);
        }
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Network error during validation.',
      });
    } finally {
      setValidating(false);
    }
  };

  const webhookUrl = `${getSheetUrl()}?action=webhook`;

  const handleCopyWebhookUrl = () => {
    if (!webhookUrl) return;
    navigator.clipboard?.writeText(webhookUrl);
    setCopiedWebhookUrl(true);
    setTimeout(() => setCopiedWebhookUrl(false), 2000);
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#111a2c] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="size-6 text-[#0059bb] dark:text-blue-400 animate-spin" />
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Loading secure Razorpay gateway configuration…
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Section Header */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-[#0059bb]/10 dark:bg-blue-950/40 border border-[#0059bb]/20 dark:border-blue-900/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <CreditCard className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span>Settings</span>
                <span>›</span>
                <span>Payment Gateway</span>
                <span>›</span>
                <span className="text-[#0059bb] dark:text-blue-400">Razorpay</span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                Razorpay Payment Gateway Settings
              </h2>
            </div>
          </div>

          {/* Live Status Badge */}
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                enabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span
                className={`size-2 rounded-full ${
                  enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400 dark:bg-slate-500'
                }`}
              />
              <span>{enabled ? 'Gateway Enabled' : 'Gateway Disabled'}</span>
            </span>

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                env === 'live'
                  ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
              }`}
            >
              {env === 'live' ? 'Live Mode' : 'Test Sandbox'}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Configure Razorpay API credentials, switch between Test and Live environments, and manage
          customer payments. Secrets are stored exclusively in Google Apps Script server properties
          (<code>PropertiesService</code>) and are never exposed to client browsers or Google Sheets cells.
        </p>
      </div>

      {/* Status / Alert Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-start gap-3 shadow-2xs ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : statusMessage.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          ) : statusMessage.type === 'error' ? (
            <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          ) : (
            <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          )}
          <span className="flex-1 leading-normal">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: Gateway Activation & Environment Selector */}
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Sliders className="size-4 text-[#0059bb] dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              1. Gateway Status &amp; Active Environment
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Enable/Disable Toggle */}
            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="razorpay-enabled"
                  className="text-sm font-bold text-slate-900 dark:text-slate-100 block cursor-pointer"
                >
                  Enable Razorpay Gateway
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  When enabled, verified customers can make online payments for repair visits and diagnostic charges.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  id="razorpay-enabled"
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0059bb]" />
              </label>
            </div>

            {/* Currency setting */}
            <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-1.5">
              <label className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
                Settlement Currency
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                >
                  <option value="INR">INR — Indian Rupee (₹)</option>
                  <option value="USD">USD — US Dollar ($)</option>
                </select>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  (Default: INR for domestic transactions)
                </span>
              </div>
            </div>
          </div>

          {/* Environment Switcher Tabs */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              Active Environment
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Test Mode Option */}
              <button
                type="button"
                onClick={() => handleSelectEnv('test')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                  env === 'test'
                    ? 'border-amber-400 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 shadow-xs ring-2 ring-amber-300/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div
                  className={`size-4 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                    env === 'test'
                      ? 'border-amber-600 bg-amber-600'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {env === 'test' && <span className="size-1.5 bg-white rounded-full" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Test Mode (Sandbox)</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                      Safe
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Process simulated transactions using Razorpay test card / UPI credentials. No actual money is debited.
                  </p>
                </div>
              </button>

              {/* Live Mode Option */}
              <button
                type="button"
                onClick={() => handleSelectEnv('live')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                  env === 'live'
                    ? 'border-red-400 dark:border-red-500 bg-red-50/70 dark:bg-red-950/30 shadow-xs ring-2 ring-red-300/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div
                  className={`size-4 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                    env === 'live'
                      ? 'border-red-600 bg-red-600'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {env === 'live' && <span className="size-1.5 bg-white rounded-full" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Live Mode (Production)</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-200 dark:bg-red-900/60 text-red-900 dark:text-red-200">
                      Real Charges
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Accept real payments from customers via UPI, Debit/Credit Cards, and Net Banking into your registered bank account.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 2: API Credentials (Test & Live) */}
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-[#0059bb] dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                2. API Credentials &amp; Key Rotation
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Editing: <strong className="text-slate-900 dark:text-slate-100">{env.toUpperCase()} Environment</strong>
            </span>
          </div>

          {/* Test Credentials Fields */}
          <div
            className={`space-y-4 p-4 rounded-xl border transition-colors ${
              env === 'test'
                ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/20'
                : 'border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-amber-500" />
                Test Mode Credentials (rzp_test_*)
              </span>
              {hasTestKeySecret && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <Check className="size-3" />
                  Test Secret Configured
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Razorpay Test Key ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. rzp_test_1234567890abcdef"
                  value={testKeyId}
                  onChange={(e) => setTestKeyId(e.target.value)}
                  className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                  Public identifier passed to Razorpay Checkout.js in Test Mode.
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Razorpay Test Key Secret
                  </label>
                  {hasTestKeySecret && (
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      (Secret saved on backend)
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showTestSecret ? 'text' : 'password'}
                    placeholder={hasTestKeySecret ? '•••••••••••••••• (Leave blank to keep current)' : 'Enter test key secret'}
                    value={testKeySecret}
                    onChange={(e) => setTestKeySecret(e.target.value)}
                    className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-9 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTestSecret((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    title={showTestSecret ? 'Hide Secret' : 'Show Secret'}
                  >
                    {showTestSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                  Leave blank to preserve existing key secret. Enter a new value only to rotate.
                </span>
              </div>
            </div>
          </div>

          {/* Live Credentials Fields */}
          <div
            className={`space-y-4 p-4 rounded-xl border transition-colors ${
              env === 'live'
                ? 'border-red-200 dark:border-red-900/60 bg-red-50/20 dark:bg-red-950/20'
                : 'border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-900 dark:text-red-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-red-500" />
                Live Mode Credentials (rzp_live_*)
              </span>
              {hasLiveKeySecret && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <Check className="size-3" />
                  Live Secret Configured
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Razorpay Live Key ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. rzp_live_1234567890abcdef"
                  value={liveKeyId}
                  onChange={(e) => setLiveKeyId(e.target.value)}
                  className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                  Public identifier passed to Razorpay Checkout.js in Production.
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Razorpay Live Key Secret
                  </label>
                  {hasLiveKeySecret && (
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      (Secret saved on backend)
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showLiveSecret ? 'text' : 'password'}
                    placeholder={hasLiveKeySecret ? '•••••••••••••••• (Leave blank to keep current)' : 'Enter live key secret'}
                    value={liveKeySecret}
                    onChange={(e) => setLiveKeySecret(e.target.value)}
                    className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-9 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLiveSecret((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    title={showLiveSecret ? 'Hide Secret' : 'Show Secret'}
                  >
                    {showLiveSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                  Leave blank to preserve existing key secret. Enter a new value only to rotate.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Webhook Configuration & URL */}
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Send className="size-4 text-[#0059bb] dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              3. Webhook Endpoint &amp; Verification Secrets
            </h3>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure webhooks in your Razorpay Dashboard under{' '}
            <strong>Settings &gt; Webhooks</strong> to receive instantaneous server-side payment notifications.
          </p>

          {/* Webhook Endpoint Display */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 block">
              Webhook URL (Copy to Razorpay Dashboard)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 select-all"
              />
              <button
                type="button"
                onClick={handleCopyWebhookUrl}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
              >
                {copiedWebhookUrl ? (
                  <>
                    <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-2 pt-1">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Recommended Webhook Events:</span>
              <span className="px-1.5 py-0.2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300">payment.captured</span>
              <span className="px-1.5 py-0.2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300">payment.failed</span>
              <span className="px-1.5 py-0.2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-mono text-slate-700 dark:text-slate-300">order.paid</span>
            </div>
          </div>

          {/* Webhook Secrets Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                  Test Webhook Secret
                </label>
                {hasTestWebhookSecret && (
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">(Configured)</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showTestWebhook ? 'text' : 'password'}
                  placeholder={hasTestWebhookSecret ? '••••••••••••••••' : 'Enter test webhook secret'}
                  value={testWebhookSecret}
                  onChange={(e) => setTestWebhookSecret(e.target.value)}
                  className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-9 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowTestWebhook((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showTestWebhook ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                  Live Webhook Secret
                </label>
                {hasLiveWebhookSecret && (
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">(Configured)</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showLiveWebhook ? 'text' : 'password'}
                  placeholder={hasLiveWebhookSecret ? '••••••••••••••••' : 'Enter live webhook secret'}
                  value={liveWebhookSecret}
                  onChange={(e) => setLiveWebhookSecret(e.target.value)}
                  className="w-full font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-3 pr-9 py-2 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#0059bb] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLiveWebhook((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showLiveWebhook ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: Validation Status & Action Buttons */}
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Backend Validation Status
              </span>
              <div className="flex items-center gap-2 mt-1">
                {isValidated ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    Verified with Razorpay API
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    <AlertTriangle className="size-3.5 text-amber-600 dark:text-amber-400" />
                    Unvalidated Credentials
                  </span>
                )}
                {lastValidatedAt && (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Last tested: {lastValidatedAt}
                  </span>
                )}
              </div>
              {validationMessage && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">{validationMessage}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={handleValidate}
                isLoading={validating}
                disabled={validating || saving}
                className="cursor-pointer"
              >
                <Zap className="size-4 mr-1 text-[#0059bb] dark:text-blue-400" />
                <span>Validate Configuration</span>
              </Button>

              <Button
                type="submit"
                variant="orange"
                size="default"
                isLoading={saving}
                disabled={saving || validating}
                className="cursor-pointer shadow-md"
              >
                <Save className="size-4 mr-1" />
                <span>Save Changes</span>
              </Button>
            </div>
          </div>

          <div className="p-3 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/60 rounded-xl text-[11.5px] text-[#00387a] dark:text-blue-300 flex items-start gap-2">
            <Shield className="size-4 shrink-0 mt-0.5 text-[#0059bb] dark:text-blue-400" />
            <span>
              <strong>Safe Verification Procedure:</strong> Clicking "Validate Configuration" executes an authenticated
              server-side read against Razorpay's <code>/v1/items</code> API. It validates the active environment's Key ID
              and Secret without charging any card, creating fake transactions, or touching client data.
            </span>
          </div>
        </div>
      </form>

      {/* SECTION 5: Recent Verified Payments (From Google Sheets Payments Tab) */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-[#0059bb] dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Recent Verified Payments (Google Sheets Sync)
            </h3>
          </div>
          <button
            type="button"
            onClick={loadRecentPayments}
            disabled={loadingPayments}
            className="text-xs font-semibold text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`size-3 ${loadingPayments ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {recentPayments.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 space-y-1">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">No payment records found yet.</p>
            <p className="text-[11px]">
              When customers complete checkout via Razorpay, verified transaction records appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Receipt Ref</th>
                  <th className="py-2.5 px-3">Service Ref</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Payment ID</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Env</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentPayments.map((p) => (
                  <tr key={p.paymentId || p.ref} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{p.time}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-slate-100">{p.ref}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">{p.bookingRef || '—'}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400">
                      ₹{p.amount} {p.currency}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{p.customerName || 'Anonymous'}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">{p.phone}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#0059bb] dark:text-blue-400 select-all">
                      {p.paymentId}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {p.status || 'captured'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                          p.env === 'live' ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-200' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                        }`}
                      >
                        {p.env || 'test'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: Explicit Confirmation Before Switching to Live Mode */}
      <Dialog isOpen={showLiveConfirmModal} onClose={cancelSwitchToLive} maxWidth="md">
        <DialogHeader
          theme="light"
          title="Switch to Live Payment Mode?"
          subtitle="Production Payment Gateway Confirmation"
          icon={<AlertTriangle className="size-5 text-red-600" />}
          onClose={cancelSwitchToLive}
        />
        <div className="p-6 space-y-4">
          <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-800 dark:text-red-300 space-y-2">
            <p className="font-bold flex items-center gap-1.5 text-sm">
              <AlertCircle className="size-4 shrink-0 text-red-600 dark:text-red-400" />
              Real Bank Debits Will Occur
            </p>
            <p className="leading-relaxed">
              You are about to switch the Razorpay payment gateway to <strong>Live Mode</strong>. Customers
              using the website will be charged real money in Indian Rupees (INR) that settles into your
              configured business bank account.
            </p>
          </div>

          <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Before proceeding, confirm that:</p>
            <ul className="list-disc list-inside space-y-0.5 text-slate-500 dark:text-slate-400">
              <li>You have entered verified live API credentials (<code>rzp_live_*</code>).</li>
              <li>Your Razorpay account KYC is approved and active.</li>
              <li>You have tested and validated the live key secret with the validation button.</li>
            </ul>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={cancelSwitchToLive}
            >
              Keep in Test Mode
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="default"
              onClick={confirmSwitchToLive}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              I Understand, Switch to Live
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
export default RazorpaySettingsSection;
