import React, { useState } from 'react';
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Shield,
  Save,
  X,
  ExternalLink,
  AlertTriangle,
  Sparkles,
  Globe,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { AdminContentService } from '../../services/sheetService';
import { Icon } from '../ui/Icon';
import { EMPTY_SETTINGS } from '../../lib/content';

interface DashboardServicesViewProps {
  services: AdminContentService[];
  onSaveService: (service: {
    row?: number;
    expect?: string;
    active: boolean;
    order: number;
    name: string;
    slug?: string;
    icon: string;
    short: string;
    long: string;
  }) => Promise<void>;
  onDeleteService?: (service: AdminContentService) => Promise<void>;
  onTogglePublish?: (service: AdminContentService, active: boolean) => Promise<void>;
  actionInProgress: Record<string, boolean>;
  availableIcons: { value: string; label: string }[];
  settingsForm?: Record<string, string>;
  setSettingsForm?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSaveSetting?: (fieldName: string) => Promise<void>;
  settingStatusMsg?: Record<string, { type: 'success' | 'error'; msg: string }>;
}

export const DashboardServicesView: React.FC<DashboardServicesViewProps> = ({
  services,
  onSaveService,
  onDeleteService,
  onTogglePublish,
  actionInProgress,
  availableIcons,
  settingsForm,
  setSettingsForm,
  onSaveSetting,
  settingStatusMsg,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(true);
  const [serviceToDelete, setServiceToDelete] = useState<AdminContentService | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingDraft, setEditingDraft] = useState<{
    row?: number;
    expect?: string;
    active: boolean;
    order: number;
    name: string;
    slug: string;
    icon: string;
    short: string;
    long: string;
  }>({
    active: true,
    order: 1,
    name: '',
    slug: '',
    icon: 'build',
    short: '',
    long: '',
  });

  const filteredServices = services.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.short || '').toLowerCase().includes(q) ||
      (s.slug || '').toLowerCase().includes(q)
    );
  });

  const handleOpenNew = () => {
    const nextOrder = services.length > 0 ? Math.max(...services.map((s) => s.order || 0)) + 1 : 1;
    setEditingDraft({
      active: true,
      order: nextOrder,
      name: '',
      slug: '',
      icon: 'build',
      short: '',
      long: '',
    });
    setIsEditing(true);
  };

  const handleOpenEdit = (s: AdminContentService) => {
    setEditingDraft({
      row: s.row,
      expect: s.slug,
      active: Boolean(s.active),
      order: s.order || 1,
      name: s.name || '',
      slug: s.slug || '',
      icon: s.icon || 'build',
      short: s.short || '',
      long: s.long || '',
    });
    setIsEditing(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft.name.trim()) return;
    await onSaveService(editingDraft);
    setIsEditing(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Layers className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] dark:text-white tracking-tight">
                Service Categories &amp; Repair Capabilities
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Logic board repair, display replacements, battery swaps, CCTV &amp; corporate AMC.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="px-3.5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="size-4" />
            <span>Add Service Category</span>
          </button>
        </div>

        <div className="relative pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search service categories..."
            className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] transition-colors"
          />
        </div>
      </div>

      {/* Services Section Public Heading & Description Editor */}
      {onSaveSetting && (
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1e2d42] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/50 text-[#a73400] dark:text-orange-400 flex items-center justify-center shrink-0">
                <Sparkles className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white">
                  Public Section Heading &amp; Overview
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Controls the headline and introductory paragraph of the IT Services section across the public portal. Stored in Google Sheets.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPreviewExpanded(!isPreviewExpanded)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#223552] hover:bg-slate-50 dark:hover:bg-[#18263e] text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye className="size-3.5" />
                <span>{isPreviewExpanded ? 'Hide Live Preview' : 'Show Live Preview'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Heading Input */}
            <div className="space-y-1.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#0b1c30] dark:text-white flex items-center gap-1.5">
                    <Sparkles className="size-3 text-[#0059bb] dark:text-blue-400" />
                    <span>Section Heading</span>
                  </label>
                  {settingStatusMsg?.servicesTitle && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        settingStatusMsg.servicesTitle.type === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {settingStatusMsg.servicesTitle.type === 'success' ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <AlertCircle className="size-3" />
                      )}
                      <span>{settingStatusMsg.servicesTitle.msg}</span>
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  disabled={actionInProgress['setting-servicesTitle']}
                  value={settingsForm?.servicesTitle ?? (EMPTY_SETTINGS.servicesTitle || '')}
                  onChange={(e) =>
                    setSettingsForm &&
                    setSettingsForm((prev) => ({ ...prev, servicesTitle: e.target.value }))
                  }
                  placeholder="e.g. IT Services & Computer Repairs in Bengaluru"
                  className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] transition-colors"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Displayed as the main title for the service specializations on the homepage and services screen.
                </p>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={actionInProgress['setting-servicesTitle']}
                  onClick={() => onSaveSetting('servicesTitle')}
                  className="px-3 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>{actionInProgress['setting-servicesTitle'] ? 'Syncing...' : 'Save Heading'}</span>
                </button>
              </div>
            </div>

            {/* Description Textarea */}
            <div className="space-y-1.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#0b1c30] dark:text-white flex items-center gap-1.5">
                    <Globe className="size-3 text-[#0059bb] dark:text-blue-400" />
                    <span>Section Description</span>
                  </label>
                  {settingStatusMsg?.servicesDescription && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        settingStatusMsg.servicesDescription.type === 'success'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {settingStatusMsg.servicesDescription.type === 'success' ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <AlertCircle className="size-3" />
                      )}
                      <span>{settingStatusMsg.servicesDescription.msg}</span>
                    </span>
                  )}
                </div>
                <textarea
                  rows={3}
                  disabled={actionInProgress['setting-servicesDescription']}
                  value={settingsForm?.servicesDescription ?? (EMPTY_SETTINGS.servicesDescription || '')}
                  onChange={(e) =>
                    setSettingsForm &&
                    setSettingsForm((prev) => ({ ...prev, servicesDescription: e.target.value }))
                  }
                  placeholder="Professional laptop and desktop repairs, chip-level motherboard diagnostics, genuine spare parts..."
                  className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] transition-colors resize-y"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Subtitle description summarizing diagnostics, genuine parts, estimates, and data confidentiality.
                </p>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={actionInProgress['setting-servicesDescription']}
                  onClick={() => onSaveSetting('servicesDescription')}
                  className="px-3 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>{actionInProgress['setting-servicesDescription'] ? 'Syncing...' : 'Save Description'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Public Website Preview */}
          {isPreviewExpanded && (
            <div className="pt-3 border-t border-slate-100 dark:border-[#1e2d42]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-1">
                <Eye className="size-3 text-[#0059bb] dark:text-blue-400" />
                <span>Live Public Preview (As Rendered On Website)</span>
              </div>
              <div className="bg-[#eff4ff] dark:bg-[#13233a] border border-[#dce9ff] dark:border-[#1e3455] rounded-xl p-4 sm:p-5">
                <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-orange-100 dark:bg-orange-950/60 text-[#a73400] dark:text-orange-300 border border-orange-200 dark:border-orange-800/60 mb-2">
                  CORE SPECIALIZATIONS
                </div>
                <h4 className="font-headline font-bold text-base sm:text-lg text-[#0b1c30] dark:text-white">
                  {settingsForm?.servicesTitle || EMPTY_SETTINGS.servicesTitle}
                </h4>
                <p className="text-xs sm:text-sm text-[#49607e] dark:text-slate-300 mt-1.5 leading-relaxed max-w-4xl">
                  {settingsForm?.servicesDescription || EMPTY_SETTINGS.servicesDescription}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServices.map((s) => (
          <div
            key={s.row || s.slug}
            className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-slate-300 dark:hover:border-[#2a3e5c] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold">
                  <Icon name={s.icon || 'build'} className="text-[20px]" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Order #{s.order || 1}</span>
                  <button
                    type="button"
                    onClick={() => onTogglePublish && onTogglePublish(s, !s.active)}
                    title={s.active ? 'Click to deactivate / unpublish' : 'Click to activate / publish'}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border transition-colors cursor-pointer ${
                      s.active
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/80'
                        : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-[#223552] hover:bg-slate-200 dark:hover:bg-[#203452]'
                    }`}
                  >
                    {s.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                  {s.name}
                </h3>
                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">
                  /services/{s.slug}
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                  {s.short || 'Hardware diagnostics and technical service.'}
                </p>
              </div>
            </div>

            <div className="pt-3 mt-4 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between">
              <a
                href={`/services/${s.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400 flex items-center gap-1 transition-colors"
              >
                <span>Live page</span>
                <ExternalLink className="size-3 text-[#0059bb] dark:text-blue-400" />
              </a>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setServiceToDelete(s)}
                  title="Delete service category"
                  className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Trash2 className="size-3.5 text-rose-600 dark:text-rose-400" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(s)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#18263e] hover:bg-slate-100 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Edit2 className="size-3" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Service Editor Modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/50 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                  <Layers className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    {editingDraft.row ? 'Edit Service Category' : 'Create Service Category'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Edits persist to Google Sheet and invalidate the live site cache.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, name: e.target.value })}
                    placeholder="e.g. Laptop Motherboard Hardware Diagnostics"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingDraft.slug}
                    onChange={(e) => setEditingDraft({ ...editingDraft, slug: e.target.value })}
                    placeholder="e.g. motherboard-repair"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Display Icon
                  </label>
                  <select
                    value={editingDraft.icon}
                    onChange={(e) => setEditingDraft({ ...editingDraft, icon: e.target.value })}
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] cursor-pointer"
                  >
                    {availableIcons.map((ic) => (
                      <option key={ic.value} value={ic.value} className="dark:bg-[#0b111e]">
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Short Summary (Hero / Card)
                  </label>
                  <textarea
                    rows={2}
                    value={editingDraft.short}
                    onChange={(e) => setEditingDraft({ ...editingDraft, short: e.target.value })}
                    placeholder="Short description shown on cards and service overview list..."
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Detailed Markdown Content
                  </label>
                  <textarea
                    rows={4}
                    value={editingDraft.long}
                    onChange={(e) => setEditingDraft({ ...editingDraft, long: e.target.value })}
                    placeholder="Markdown explanation of diagnosis protocol, equipment used, warranty terms..."
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] font-mono text-[11px]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingDraft.active}
                      onChange={(e) => setEditingDraft({ ...editingDraft, active: e.target.checked })}
                      className="rounded border-slate-300 text-[#0059bb] focus:ring-blue-500"
                    />
                    <span className="font-semibold">Active on Public Website</span>
                  </label>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/50 dark:bg-[#142034] flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <div>
                  {editingDraft.row && onDeleteService && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        const target = services.find(
                          (x) => x.row === editingDraft.row || x.slug === editingDraft.slug
                        );
                        if (target) setServiceToDelete(target);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete Service</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-[#18263e] border border-slate-200 dark:border-[#223552] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#203452] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionInProgress['save-service']}
                    className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 text-xs shadow-xs cursor-pointer transition-colors"
                  >
                    <Save className="size-4" />
                    <span>{actionInProgress['save-service'] ? 'Saving...' : 'Save Service'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {serviceToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setServiceToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  Confirm Service Deletion
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action permanently removes the service category.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">Service to be deleted:</div>
              <div className="font-bold text-[#0b1c30] dark:text-white text-sm">{serviceToDelete.name}</div>
              <div className="font-mono text-slate-400 dark:text-slate-500 text-[10px]">/services/{serviceToDelete.slug}</div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to delete this service? It will be removed from the central database, Google Sheet catalog, and immediately taken down from the public website.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1e2d42]">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setServiceToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-[#223552] cursor-pointer disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  if (!onDeleteService) return;
                  setIsDeleting(true);
                  try {
                    await onDeleteService(serviceToDelete);
                    setServiceToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Service Category'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardServicesView;
