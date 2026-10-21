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
      placeholder: 'e.g. 10-digit phone number',
      helper: 'Displayed on website navigation bar, header call link, and footer contact.',
    },
    {
      name: 'whatsapp',
      label: 'WhatsApp Support Number (without +)',
      icon: MessageSquare,
      placeholder: 'e.g. 919876543210',
      helper: 'Used for direct WhatsApp chat buttons throughout the public website.',
    },
    {
      name: 'hours',
      label: 'Operating Hours',
      icon: Clock,
      placeholder: 'e.g. Mon-Sat 10:00 AM - 8:00 PM',
      helper: 'Working hours displayed in the header banner and footer.',
    },
    {
      name: 'address',
      label: 'Primary Physical Address',
      icon: MapPin,
      placeholder: 'e.g. Service desk physical address',
      helper: 'Primary service desk location shown across the public portal.',
    },
    {
      name: 'email',
      label: 'Official Notification Email',
      icon: Mail,
      placeholder: 'e.g. contact@itkingdom.in',
      helper: 'Customer correspondence email shown on website footer and invoice headers.',
    },
    {
      name: 'announcement',
      label: 'Top Global Announcement Banner',
      icon: Megaphone,
      placeholder: 'e.g. Notice banner text (leave empty if none)',
      helper: 'Notice banner at the very top of the website.',
    },
    {
      name: 'gstin',
      label: 'GSTIN (GST Identification Number)',
      icon: FileSpreadsheet,
      placeholder: 'e.g. 29AAAAA0000A1Z5',
      helper: 'GSTIN displayed in the footer when non-empty.',
    },
    {
      name: 'onlineSupportFee',
      label: 'Online Support Fee (₹)',
      icon: Coins,
      placeholder: 'e.g. 299',
      helper: 'Remote consultation fee shown in booking flow when online mode is selected.',
    },
    {
      name: 'serviceAreas',
      label: 'Service Areas (Comma-Separated)',
      icon: Map,
      placeholder: 'e.g. Central Bengaluru, East Zone, North Zone, South Zone',
      helper: 'Localities that populate booking dropdowns, service areas page, and footer.',
    },
    {
      name: 'deviceBrands',
      label: 'Supported Device Brands (Comma-Separated)',
      icon: Tag,
      placeholder: 'e.g. Dell, HP, Lenovo, Asus, Acer',
      helper: 'Hardware brands that populate the booking brand selector.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-2">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center shrink-0">
            <Sliders className="size-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight">
              Operational Hub Settings &amp; Public Metadata
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Save per-field changes directly to the Google Sheet backend. Updates immediately invalidate
              the public website cache.
            </p>
          </div>
        </div>
      </div>

      {/* Connected Server Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Shield className="size-4 text-emerald-600" />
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
                className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#0b1c30] flex items-center gap-2">
                      <Icon className="size-3.5 text-[#0059bb]" />
                      <span>{f.label}</span>
                    </label>

                    {status && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          status.type === 'success'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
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
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white transition-colors"
                  />

                  <p className="text-[11px] text-slate-500 leading-relaxed">{f.helper}</p>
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
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Laptop className="size-4 text-slate-500" />
              <span>Local Session Controls</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Browser-local preferences for the owner workstation. Not synced to remote database.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] font-semibold border border-slate-200">
            Frontend-Only Local
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between">
            <div>
              <div className="font-bold text-[#0b1c30]">Audio Intake Chime</div>
              <div className="text-[11px] text-slate-500">Play chime on incoming repair booking</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localAudioAlerts}
                onChange={(e) => setLocalAudioAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0059bb]"></div>
            </label>
          </div>

          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between">
            <div>
              <div className="font-bold text-[#0b1c30]">Auto-Sync Heartbeat</div>
              <div className="text-[11px] text-slate-500">Background sheet polling interval</div>
            </div>
            <select
              value={autoRefreshRate}
              onChange={(e) => setAutoRefreshRate(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-[#0b1c30] focus:border-[#0059bb] cursor-pointer"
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
