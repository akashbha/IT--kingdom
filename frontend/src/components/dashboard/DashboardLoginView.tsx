import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Cpu,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'motion/react';

export interface DashboardLoginViewProps {
  onLogin: (email: string, password: string, remember: boolean) => Promise<{ success: boolean; error?: string }>;
  onBackToSite?: () => void;
  defaultEmail?: string;
}

export const DashboardLoginView: React.FC<DashboardLoginViewProps> = ({
  onLogin,
  onBackToSite,
  defaultEmail = 'rachutinexit4545@gmail.com',
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please provide both administrator email and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await onLogin(email.trim(), password, rememberMe);
      if (!res.success) {
        setError(res.error || 'Authentication rejected. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err?.message || 'Connection to authentication server failed. Please ensure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#071324] font-sans selection:bg-blue-500 selection:text-white">
      {/* Background Graphic Asset (Haikei Backdrop) */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-85"
        style={{ backgroundImage: `url('/assets/admin/login-backdrop.svg')` }}
      />

      {/* Cyber Noise Mesh & Ambient Gradient */}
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
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-gradient-to-br from-blue-600 to-[#004596] shadow-lg shadow-blue-900/40 text-white mb-4 border border-blue-400/30">
            <Cpu className="size-7 text-white" />
          </div>

          <div className="flex items-center justify-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#ea580c] bg-orange-950/40 border border-orange-700/40 px-2.5 py-0.5 rounded-full">
              Executive Portal
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 border border-emerald-700/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              TLS Encrypted
            </span>
          </div>

          <h1 className="text-2xl font-bold text-white tracking-tight">
            IT Kingdom Control Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Bengaluru IT Hardware & Chip-Level Administration Desk
          </p>
        </div>

        {/* Error Feedback Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-5 p-3.5 rounded-2xl bg-rose-950/60 border border-rose-600/40 text-rose-200 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="size-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{error}</div>
          </motion.div>
        )}

        {/* Sign In Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Authorized Administrator Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Mail className="size-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@itkingdom.in"
                className="w-full pl-10 pr-4 py-2.5 bg-[#071324] border border-[#1e3455] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Security Password
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Lock className="size-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-[#071324] border border-[#1e3455] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-400 hover:text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 rounded border-[#1e3455] bg-[#071324] text-blue-600 focus:ring-0 cursor-pointer"
              />
              <span>Remember this workstation</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-[#004596] hover:from-blue-500 hover:to-blue-600 text-white font-semibold text-sm shadow-lg shadow-blue-900/40 hover:shadow-blue-800/60 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Authenticating Session...</span>
              </>
            ) : (
              <>
                <span>Sign In to Control Hub</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

        {/* Security Footer Notice */}
        <div className="mt-7 pt-5 border-t border-[#1b2d47]/80 text-center">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="size-3.5 text-blue-400" />
            <span>Authorized access only. All actions logged to immutable audit records.</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
