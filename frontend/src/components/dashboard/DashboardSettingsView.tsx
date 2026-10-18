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
  Info,
  Laptop,
} from 'lucide-react';

interface DashboardSettingsViewProps {
  settingsForm: Record<string, string>;
  setSettingsForm: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSaveSetting: (fieldName: string) => Promise<void>;
  settingStatusMsg: Record<string, { type: 'success' | 'error'; msg: string }>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardSettingsView: React.FC<DashboardSettingsViewProps> = ({
  settingsForm,
  setSettingsForm,
  onSaveSetting,
  settingStatusMsg,
  actionInProgress,
}) => {
  // Local frontend-only preferences
  const [localAudioAlerts, setLocalAudioAlerts] = useState(true);
  const [autoRefreshRate, setAutoRefreshRate] = useState('60');

  const fields = [
    {
      name: 'phone',
      label: 'Store & Helpdesk Phone',
      icon: Phone,
      placeholder: '095352 44594',
      helper: 'Displayed on website navigation bar, header call link, and footer contact.',
    },
    {
      name: 'whatsapp',
      label: 'WhatsApp Support Number (without +)',
      icon: MessageSquare,
      placeholder: '919535244594',
      helper: 'Used for direct WhatsApp chat buttons throughout the public website.',
    },
    {
      name: 'hours',
      label: 'Operating Hours',
      icon: Clock,
      placeholder: 'Mon-Sat 10:00 AM - 9:00 PM, Sun 11:00 AM - 6:00 PM',
      helper: 'Working hours displayed in the header banner and footer.',
    },
    {
      name: 'address',
      label: 'Primary Hub Physical Address',
      icon: MapPin,
      placeholder: '100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038',
      helper: 'Primary walk-in diagnostic lab location shown across the public portal.',
    },
    {
      name: 'email',
      label: 'Official Notification Email',
      icon: Mail,
      placeholder: 'support@itkingdom.in',
      helper: 'Customer correspondence email shown on website footer and invoice headers.',
    },
    {
      name: 'announcement',
      label: 'Top Global Announcement Banner',
      icon: Megaphone,
      placeholder: 'Same-Day MacBook Logic Board Repair Available across Bengaluru',
      helper: 'Emergency or promotional notice banner at the very top of the website.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-lg space-y-2">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <Sliders className="size-5 text-[#60a5fa]" />
          <span>Operational Hub Settings &amp; Public Metadata</span>
        </h2>
        <p className="text-xs text-slate-400">
          Save per-field changes directly to the Google Sheet backend. Updates immediately invalidate
          the public website cache.
        </p>
      </div>

      {/* Connected Server Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Shield className="size-4 text-emerald-400" />
          <span>Connected Google Sheet &amp; Website Parameters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((f) => {
            const Icon = f.icon;
            const isSaving = actionInProgress[`setting-${f.name}`];
            const status = settingStatusMsg[f.name];

            return (
              <div
                key={f.name}
                className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-md space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white flex items-center gap-2">
                      <Icon className="size-3.5 text-[#60a5fa]" />
                      <span>{f.label}</span>
                    </label>

                    {status && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          status.type === 'success'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : 'bg-red-950 text-red-300 border border-red-500/40'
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

                  <input
                    type="text"
                    value={settingsForm[f.name] ?? ''}
                    disabled={isSaving}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, [f.name]: e.target.value }))
                    }
                    placeholder={f.placeholder}
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0059bb]"
                  />

                  <p className="text-[11px] text-slate-400">{f.helper}</p>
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
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-[#182a45] pb-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Laptop className="size-4 text-slate-400" />
              <span>Local Session Controls</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Browser-local preferences for the owner workstation. Not synced to remote database.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[10px] border border-slate-700">
            Frontend-Only Local
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-[#0e203a] border border-[#1d3558] flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Audio Intake Chime</div>
              <div className="text-[11px] text-slate-400">Play chime on incoming repair booking</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localAudioAlerts}
                onChange={(e) => setLocalAudioAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0059bb]"></div>
            </label>
          </div>

          <div className="p-3 rounded-xl bg-[#0e203a] border border-[#1d3558] flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">Auto-Sync Heartbeat</div>
              <div className="text-[11px] text-slate-400">Background sheet polling interval</div>
            </div>
            <select
              value={autoRefreshRate}
              onChange={(e) => setAutoRefreshRate(e.target.value)}
              className="bg-[#081528] border border-[#203759] rounded-lg px-2.5 py-1 text-xs text-white"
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
