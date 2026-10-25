import React, { useState } from 'react';
import {
  Sliders,
  Phone,
  MessageSquare,
  Clock,
  MapPin,
  Mail,
  Megaphone,
  Save,
  CheckCircle2,
  AlertCircle,
  Shield,
  Laptop,
  FileSpreadsheet,
  Coins,
  Map,
  Tag,
  Globe,
  Sparkles,
  Share2,
  Navigation,
  Compass,
  Building,
  Bell,
  Layers,
  KeyRound,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { EMPTY_SETTINGS } from '../../lib/content';
import { adminChangePassword } from '../../services/sheetService';

interface DashboardSettingsViewProps {
  settingsForm: Record<string, string>;
  setSettingsForm: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSaveSetting: (fieldName: string) => Promise<void>;
  settingStatusMsg: Record<string, { type: 'success' | 'error'; msg: string }>;
  actionInProgress: Record<string, boolean>;
  sessionToken?: string;
  initialCategory?: string;
  onErrorBanner?: (msg: string) => void;
  onSuccessBanner?: (msg: string) => void;
}

interface SettingField {
  name: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
  helper: string;
  category: 'business' | 'hero' | 'services' | 'coverage' | 'social_seo' | 'notifications';
  multiline?: boolean;
}

export const DashboardSettingsView: React.FC<DashboardSettingsViewProps> = ({
  settingsForm,
  setSettingsForm,
  onSaveSetting,
  settingStatusMsg,
  actionInProgress,
  sessionToken = '',
  initialCategory = 'all',
  onErrorBanner,
  onSuccessBanner,
}) => {
  // Local frontend-only preferences
  const [localAudioAlerts, setLocalAudioAlerts] = useState(true);
  const [autoRefreshRate, setAutoRefreshRate] = useState('60');
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);

  // Admin Password Management state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [pwStatus, setPwStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);

    if (!newPassword || newPassword.length < 8) {
      setPwStatus({ type: 'error', message: 'New password must be at least 8 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwStatus({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await adminChangePassword({
        currentPassword: currentPassword || undefined,
        newPassword,
        confirmPassword,
        token: sessionToken,
      });

      if (res.ok) {
        setPwStatus({
          type: 'success',
          message: res.message || 'Admin password updated successfully and synced with database.',
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        if (onSuccessBanner) {
          onSuccessBanner('Admin password updated successfully!');
        }
      } else {
        setPwStatus({
          type: 'error',
          message: res.message || 'Failed to update admin password. Check your current password.',
        });
        if (onErrorBanner) {
          onErrorBanner(res.message || 'Failed to update admin password.');
        }
      }
    } catch (err: any) {
      setPwStatus({
        type: 'error',
        message: err?.message || 'Unexpected network error updating password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const fields: SettingField[] = [
    // 1. Business Profile & Contact
    {
      name: 'phone',
      label: 'Store & Helpdesk Phone',
      icon: Phone,
      placeholder: 'e.g. 9620969619',
      helper: 'Primary customer phone displayed across header, floating call action, and footer.',
      category: 'business',
    },
    {
      name: 'whatsapp',
      label: 'WhatsApp Support Number (with country code, no +)',
      icon: MessageSquare,
      placeholder: 'e.g. 919620969619',
      helper: 'Used for direct WhatsApp chat buttons throughout the public website.',
      category: 'business',
    },
    {
      name: 'email',
      label: 'Official Contact Email',
      icon: Mail,
      placeholder: 'e.g. contact@itkingdom.in',
      helper: 'Public customer correspondence email shown on website footer.',
      category: 'business',
    },
    {
      name: 'hours',
      label: 'Operating Hours',
      icon: Clock,
      placeholder: 'e.g. Mon–Sun · 10:00 AM–9:30 PM',
      helper: 'Working hours displayed in the header banner, footer, and confirmation emails.',
      category: 'business',
    },
    {
      name: 'address',
      label: 'Full Headquarters Address',
      icon: MapPin,
      placeholder: 'e.g. 4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru, Karnataka 560060',
      helper: 'Full address rendered on contact pages, footer, and schema metadata.',
      category: 'business',
      multiline: true,
    },
    {
      name: 'streetAddress',
      label: 'HQ Street Address / Landmark',
      icon: Building,
      placeholder: 'e.g. 4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
      helper: 'Short street address shown in top utility bar and local structured data.',
      category: 'business',
    },
    {
      name: 'postalCode',
      label: 'Postal Code (PIN)',
      icon: MapPin,
      placeholder: 'e.g. 560060',
      helper: '6-digit Bengaluru PIN code for local search schema.',
      category: 'business',
    },

    // 2. Website Hero & Branding
    {
      name: 'heroTitle',
      label: 'Homepage Hero Main Headline (H1)',
      icon: Sparkles,
      placeholder: 'e.g. Laptop Repairs, Laptop Spares & Enterprise Hardware',
      helper: 'Primary H1 headline rendered at the top of the homepage hero section.',
      category: 'hero',
    },
    {
      name: 'heroSubtitle',
      label: 'Homepage Hero Subtitle / Subheadline',
      icon: Tag,
      placeholder: 'e.g. Handled by Bengaluru’s Trusted IT Partner',
      helper: 'Subheadline pill badge above or below the main hero title.',
      category: 'hero',
    },
    {
      name: 'heroDescription',
      label: 'Homepage Hero Description',
      icon: Globe,
      placeholder: 'e.g. Expert chip-level laptop repair with genuine laptop spares...',
      helper: 'Paragraph text describing IT Kingdom services on the homepage.',
      category: 'hero',
      multiline: true,
    },
    {
      name: 'trustBadge1',
      label: 'Trust Badge 1',
      icon: Shield,
      placeholder: 'e.g. Chip-Level Lab Warranty',
      helper: 'Primary trust badge pill displayed under hero headline.',
      category: 'hero',
    },
    {
      name: 'trustBadge2',
      label: 'Trust Badge 2',
      icon: Shield,
      placeholder: 'e.g. Same-Day Dispatch',
      helper: 'Second trust badge pill displayed under hero headline.',
      category: 'hero',
    },
    {
      name: 'trustBadge3',
      label: 'Trust Badge 3',
      icon: Shield,
      placeholder: 'e.g. 100% Genuine Spares',
      helper: 'Third trust badge pill displayed under hero headline.',
      category: 'hero',
    },
    {
      name: 'trustBadge4',
      label: 'Trust Badge 4',
      icon: Shield,
      placeholder: 'e.g. 4.9★ Google Verified',
      helper: 'Fourth trust badge pill displayed under hero headline.',
      category: 'hero',
    },
    {
      name: 'heroCtaText',
      label: 'Hero Primary CTA Button Label',
      icon: Navigation,
      placeholder: 'e.g. Book a Repair / Diagnostic Visit',
      helper: 'Label for the primary high-emphasis orange action button in the hero.',
      category: 'hero',
    },
    {
      name: 'heroSecondaryCtaText',
      label: 'Hero Secondary CTA Button Label',
      icon: Layers,
      placeholder: 'e.g. Spares & Hardware Shop',
      helper: 'Label for the secondary action button in the hero.',
      category: 'hero',
    },
    {
      name: 'announcement',
      label: 'Top Global Announcement Banner',
      icon: Megaphone,
      placeholder: 'e.g. Service Area: Bengaluru — Kengeri, Ullal, RR Nagar, Nagarbhavi...',
      helper: 'Dismissible notice banner at the top of every public page. Leave empty to hide.',
      category: 'hero',
      multiline: true,
    },

    // 2.5. IT Services Section & Overview
    {
      name: 'servicesTitle',
      label: 'IT Services Section Heading',
      icon: Sparkles,
      placeholder: 'e.g. IT Services & Computer Repairs in Bengaluru',
      helper: 'Primary heading displayed above the services cards on the public homepage and services directory.',
      category: 'services',
    },
    {
      name: 'servicesDescription',
      label: 'IT Services Section Description',
      icon: Globe,
      placeholder: 'e.g. Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts...',
      helper: 'Professional description summarizing IT services, diagnostics, estimates, and data confidentiality.',
      category: 'services',
      multiline: true,
    },

    // 3. Local SEO & Maps Location
    {
      name: 'latitude',
      label: 'WGS84 Latitude',
      icon: Compass,
      placeholder: 'e.g. 12.9258884',
      helper: 'Exact GPS latitude for Google local business schema.',
      category: 'social_seo',
    },
    {
      name: 'longitude',
      label: 'WGS84 Longitude',
      icon: Compass,
      placeholder: 'e.g. 77.4858055',
      helper: 'Exact GPS longitude for Google local business schema.',
      category: 'social_seo',
    },
    {
      name: 'googleBusinessUrl',
      label: 'Google Business Profile URL',
      icon: Globe,
      placeholder: 'e.g. https://maps.google.com/?cid=...',
      helper: 'Direct link to IT Kingdom Google Business listing.',
      category: 'social_seo',
    },
    {
      name: 'googleReviewsUrl',
      label: 'Google Customer Reviews URL',
      icon: Share2,
      placeholder: 'e.g. https://g.page/r/.../review',
      helper: 'Direct link for customers to post verified Google reviews.',
      category: 'social_seo',
    },
    {
      name: 'googleMapsUrl',
      label: 'Direct Google Maps Directions URL',
      icon: Map,
      placeholder: 'e.g. https://www.google.com/maps/place/...',
      helper: 'Destination when visitors click HQ address in header or footer.',
      category: 'social_seo',
    },
    {
      name: 'googleMapsEmbedUrl',
      label: 'Google Maps Embed URL',
      icon: MapPin,
      placeholder: 'e.g. https://www.google.com/maps/embed?...',
      helper: 'Google Maps embed iframe source for public location widget.',
      category: 'social_seo',
      multiline: true,
    },

    // 4. Social Media Links
    {
      name: 'facebookUrl',
      label: 'Facebook Page URL',
      icon: Share2,
      placeholder: 'e.g. https://facebook.com/itkingdom',
      helper: 'Official Facebook page link in footer.',
      category: 'social_seo',
    },
    {
      name: 'instagramUrl',
      label: 'Instagram Profile URL',
      icon: Share2,
      placeholder: 'e.g. https://instagram.com/itkingdom',
      helper: 'Official Instagram profile link in footer.',
      category: 'social_seo',
    },
    {
      name: 'linkedinUrl',
      label: 'LinkedIn Company URL',
      icon: Share2,
      placeholder: 'e.g. https://linkedin.com/company/itkingdom',
      helper: 'Corporate LinkedIn profile link in footer.',
      category: 'social_seo',
    },
    {
      name: 'youtubeUrl',
      label: 'YouTube Channel URL',
      icon: Share2,
      placeholder: 'e.g. https://youtube.com/@itkingdom',
      helper: 'Technical repair and walkthrough channel link in footer.',
      category: 'social_seo',
    },
    {
      name: 'twitterUrl',
      label: 'Twitter / X Profile URL',
      icon: Share2,
      placeholder: 'e.g. https://x.com/itkingdom',
      helper: 'Official X/Twitter handle link in footer.',
      category: 'social_seo',
    },

    // 5. Operations & Notifications
    {
      name: 'serviceAreas',
      label: 'Service Areas (Comma-Separated)',
      icon: Map,
      placeholder: 'e.g. Kengeri, Ullal, RR Nagar, Nagarbhavi, Vijayanagar, Gnana Bharathi, Kumbalgodu, Bidadi',
      helper: 'Localities that populate booking dropdowns, service areas page, and announcement.',
      category: 'coverage',
      multiline: true,
    },
    {
      name: 'deviceBrands',
      label: 'Supported Device Brands (Comma-Separated)',
      icon: Tag,
      placeholder: 'e.g. Dell, HP, Lenovo, Asus, Acer, Apple, MSI',
      helper: 'Hardware brands that populate booking brand dropdowns.',
      category: 'coverage',
    },
    {
      name: 'gstin',
      label: 'GSTIN (GST Identification Number)',
      icon: FileSpreadsheet,
      placeholder: 'e.g. 29AAAAA0000A1Z5',
      helper: 'GSTIN displayed in footer and quotation receipts.',
      category: 'coverage',
    },
    {
      name: 'shopCategories',
      label: 'Shop Categories (Comma-Separated)',
      icon: Layers,
      placeholder: 'e.g. Assembled Desktop, Refurbished, IT Accessories, Branded Laptop/Desktop',
      helper: 'Controls public Shop category tabs and order.',
      category: 'coverage',
    },
    {
      name: 'notifyEmail',
      label: 'Staff Notification Email Recipient',
      icon: Bell,
      placeholder: 'e.g. itkingdom.support.in@gmail.com',
      helper: 'Receives alerts for every new booking, lead, and hardware inquiry. Overrides or supplements NOTIFY_EMAIL property.',
      category: 'notifications',
    },
  ];

  const categoryPills = [
    { id: 'all', label: 'All Settings' },
    { id: 'security', label: '🔐 Password & Security' },
    { id: 'services', label: 'IT Services Section' },
    { id: 'business', label: 'Business & Contact' },
    { id: 'hero', label: 'Website Hero & Banner' },
    { id: 'coverage', label: 'Service Areas & Shop' },
    { id: 'social_seo', label: 'SEO, Maps & Social' },
    { id: 'notifications', label: 'Alerts & Email' },
  ];

  const filteredFields = fields.filter((f) => activeCategory === 'all' || f.category === activeCategory);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Sliders className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                Website Content Management &amp; Hub Parameters
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage website headings, announcements, contact information, service coverage, and notification recipients without editing source code.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center">
            <CheckCircle2 className="size-3.5" />
            <span>Google Sheets Live Sync</span>
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800 pb-1">
          {categoryPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setActiveCategory(pill.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                activeCategory === pill.id
                  ? 'bg-[#0059bb] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Password & Access Security Card */}
      {(activeCategory === 'all' || activeCategory === 'security') && (
        <div className="bg-gradient-to-br from-white via-white to-blue-50/40 dark:from-[#111a2c] dark:via-[#111a2c] dark:to-[#0c1626] border-2 border-blue-200/90 dark:border-blue-900/60 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <KeyRound className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                    Admin Password Management
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                    Bcrypt 12 Rounds
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Change the master login password for the IT Kingdom Admin Portal. Changes take effect immediately and securely write-through to your database.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1 rounded-full self-start sm:self-auto">
              <ShieldCheck className="size-3.5" />
              <span>Google Sheets &amp; In-Memory Secured</span>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {pwStatus && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
                  pwStatus.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                }`}
              >
                {pwStatus.type === 'success' ? (
                  <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="size-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                )}
                <span>{pwStatus.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Current Password</span>
                  <span className="text-[10px] font-normal text-slate-400">(Optional if Google OAuth)</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full text-xs font-mono px-3 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                    aria-label="Toggle password visibility"
                  >
                    {showCurrentPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>New Password</span>
                  <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">Min 8 chars</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    required
                    minLength={8}
                    className="w-full text-xs font-mono px-3 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                    aria-label="Toggle password visibility"
                  >
                    {showNewPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Confirm New Password</span>
                  {confirmPassword && (
                    <span
                      className={`text-[10px] font-bold ${
                        newPassword === confirmPassword ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                      }`}
                    >
                      {newPassword === confirmPassword ? '✓ Passwords match' : '✗ Does not match'}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    minLength={8}
                    className="w-full text-xs font-mono px-3 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-[#0c1424] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                    aria-label="Toggle password visibility"
                  >
                    {showConfirmPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Lock className="size-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Encrypted via Bcrypt salt-12. Synchronized to Google Sheets Users &amp; SiteSettings tabs.</span>
              </div>
              <button
                type="submit"
                disabled={isChangingPassword || !newPassword || newPassword.length < 8 || newPassword !== confirmPassword}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0059bb] hover:bg-[#004799] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="size-3.5" />
                    <span>Update Admin Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Connected Server Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Shield className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span>Connected Parameters ({filteredFields.length} Fields)</span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Clicking &quot;Save Field&quot; updates Google Sheets and invalidates public cache immediately.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFields.map((f) => {
            const Icon = f.icon;
            const isSaving = actionInProgress[`setting-${f.name}`];
            const status = settingStatusMsg[f.name];

            return (
              <div
                key={f.name}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Icon className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                      <span>{f.label}</span>
                    </label>

                    {status && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          status.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {status.type === 'success' ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <AlertCircle className="size-3" />
                        )}
                        <span>{status.msg}</span>
                      </span>
                    )}
                  </div>

                  {f.multiline ? (
                    <textarea
                      rows={2}
                      value={settingsForm[f.name] ?? (f.name === 'servicesTitle' ? (EMPTY_SETTINGS.servicesTitle || '') : f.name === 'servicesDescription' ? (EMPTY_SETTINGS.servicesDescription || '') : '')}
                      disabled={isSaving}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, [f.name]: e.target.value }))
                      }
                      placeholder={f.placeholder}
                      className="w-full bg-slate-50/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] focus:bg-white dark:focus:bg-slate-900 transition-colors resize-y"
                    />
                  ) : (
                    <input
                      type="text"
                      value={settingsForm[f.name] ?? (f.name === 'servicesTitle' ? (EMPTY_SETTINGS.servicesTitle || '') : f.name === 'servicesDescription' ? (EMPTY_SETTINGS.servicesDescription || '') : '')}
                      disabled={isSaving}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, [f.name]: e.target.value }))
                      }
                      placeholder={f.placeholder}
                      className="w-full bg-slate-50/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] focus:bg-white dark:focus:bg-slate-900 transition-colors"
                    />
                  )}

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{f.helper}</p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onSaveSetting(f.name)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="size-3.5" />
                    <span>{isSaving ? 'Syncing...' : 'Save Field'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Local Preferences (Clearly Labeled as Frontend-Only) */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Laptop className="size-4 text-slate-500 dark:text-slate-400" />
              <span>Workstation Controls</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Browser-local preferences for the owner workstation. Not synced to remote database.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[10px] font-semibold border border-slate-200 dark:border-slate-700">
            Frontend-Only Local
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">Audio Intake Chime</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Play chime on incoming repair booking</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localAudioAlerts}
                onChange={(e) => setLocalAudioAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0059bb]"></div>
            </label>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900 dark:text-slate-100">Auto-Sync Heartbeat</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Background sheet polling interval</div>
            </div>
            <select
              value={autoRefreshRate}
              onChange={(e) => setAutoRefreshRate(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:border-[#0059bb] cursor-pointer"
            >
              <option value="30">30 Seconds</option>
              <option value="60">60 Seconds</option>
              <option value="120">2 Minutes</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSettingsView;
