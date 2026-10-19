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
} from 'lucide-react';
import { AdminContentService } from '../../services/sheetService';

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
}

export const DashboardServicesView: React.FC<DashboardServicesViewProps> = ({
  services,
  onSaveService,
  onDeleteService,
  onTogglePublish,
  actionInProgress,
  availableIcons,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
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
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center shrink-0">
              <Layers className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight">
                Service Categories &amp; Repair Capabilities
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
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

        <div className="relative pt-2 border-t border-slate-100">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search service categories..."
            className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServices.map((s) => (
          <div
            key={s.row || s.slug}
            className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0059bb] flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">
                    {s.icon || 'build'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-slate-400 font-semibold">Order #{s.order || 1}</span>
                  <button
                    type="button"
                    onClick={() => onTogglePublish && onTogglePublish(s, !s.active)}
                    title={s.active ? 'Click to deactivate / unpublish' : 'Click to activate / publish'}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border transition-colors cursor-pointer ${
                      s.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {s.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0b1c30] group-hover:text-[#0059bb] transition-colors">
                  {s.name}
                </h3>
                <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                  /services/{s.slug}
                </span>
                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {s.short || 'High precision diagnostics and OEM parts service backed by warranty.'}
                </p>
              </div>
            </div>

            <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between">
              <a
                href={`/services/${s.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-slate-500 hover:text-[#0059bb] flex items-center gap-1 transition-colors"
              >
                <span>Live page</span>
                <ExternalLink className="size-3 text-[#0059bb]" />
              </a>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setServiceToDelete(s)}
                  title="Delete service category"
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Trash2 className="size-3.5 text-rose-600" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(s)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center">
                  <Layers className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    {editingDraft.row ? 'Edit Service Category' : 'Create Service Category'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Edits persist to Google Sheet and invalidate the live site cache.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, name: e.target.value })}
                    placeholder="e.g. MacBook Logic Board Chip-Level Repair"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={editingDraft.slug}
                    onChange={(e) => setEditingDraft({ ...editingDraft, slug: e.target.value })}
                    placeholder="e.g. motherboard-repair"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Display Icon
                  </label>
                  <select
                    value={editingDraft.icon}
                    onChange={(e) => setEditingDraft({ ...editingDraft, icon: e.target.value })}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:border-[#0059bb] focus:bg-white cursor-pointer"
                  >
                    {availableIcons.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Short Summary (Hero / Card)
                  </label>
                  <textarea
                    rows={2}
                    value={editingDraft.short}
                    onChange={(e) => setEditingDraft({ ...editingDraft, short: e.target.value })}
                    placeholder="Short description shown on cards and service overview list..."
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Detailed Markdown Content
                  </label>
                  <textarea
                    rows={4}
                    value={editingDraft.long}
                    onChange={(e) => setEditingDraft({ ...editingDraft, long: e.target.value })}
                    placeholder="Markdown explanation of diagnosis protocol, equipment used, warranty terms..."
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white font-mono text-[11px]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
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

              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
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
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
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
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionInProgress['save-service']}
                    className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 text-xs shadow-xs cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setServiceToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30]">
                  Confirm Service Deletion
                </h3>
                <p className="text-xs text-slate-500">
                  This action permanently removes the service category.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-slate-500 text-[11px]">Service to be deleted:</div>
              <div className="font-bold text-[#0b1c30] text-sm">{serviceToDelete.name}</div>
              <div className="font-mono text-slate-400 text-[10px]">/services/{serviceToDelete.slug}</div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this service? It will be removed from the central database, Google Sheet catalog, and immediately taken down from the public website.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setServiceToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer disabled:opacity-50"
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
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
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
