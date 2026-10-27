import React, { useState, useMemo } from 'react';
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Save,
  X,
  ExternalLink,
  AlertTriangle,
  Sparkles,
  Globe,
  Eye,
  AlertCircle,
  Star,
  ArrowUp,
  ArrowDown,
  Archive,
  Image as ImageIcon,
  Check,
  Filter,
} from 'lucide-react';
import { AdminContentService } from '../../services/sheetService';
import { Icon } from '../ui/Icon';
import { EMPTY_SETTINGS } from '../../lib/content';

interface DashboardServicesViewProps {
  services: AdminContentService[];
  onSaveService: (
    service: Partial<AdminContentService> & { name: string },
    row?: number,
    expect?: string
  ) => Promise<void>;
  onDeleteService?: (service: AdminContentService, archive?: boolean) => Promise<void>;
  onTogglePublish?: (service: AdminContentService, active: boolean) => Promise<void>;
  onToggleFeatured?: (service: AdminContentService, featured: boolean) => Promise<void>;
  onToggleStatus?: (service: AdminContentService, status: string) => Promise<void>;
  onReorderServices?: (items: { id: string; order: number }[]) => Promise<void>;
  actionInProgress: Record<string, boolean>;
  availableIcons: { value: string; label: string }[];
  settingsForm?: Record<string, string>;
  setSettingsForm?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSaveSetting?: (fieldName: string) => Promise<void>;
  settingStatusMsg?: Record<string, { type: 'success' | 'error'; msg: string }>;
}

const PRESET_SERVICE_IMAGES = [
  { label: 'Screen Replacement', url: '/assets/services/screen-replacement.jpg' },
  { label: 'Battery Replacement', url: '/assets/services/battery-replacement.jpg' },
  { label: 'Motherboard Repair', url: '/assets/services/motherboard-repair.webp' },
  { label: 'RAM Upgrade', url: '/assets/services/ram-upgrade.webp' },
  { label: 'SSD Upgrade', url: '/assets/services/ssd-upgrade.jpg' },
  { label: 'Keyboard Replacement', url: '/assets/services/keyboard-replacement.jpg' },
];

const STANDARD_CATEGORIES = [
  'Screen Replacement',
  'Battery & Power',
  'Motherboard & Chip-Level',
  'Memory & Storage',
  'Keyboards & Hinges',
  'Enterprise & Security',
  'Software & OS',
  'Data Recovery',
  'General Diagnostics',
];

export const DashboardServicesView: React.FC<DashboardServicesViewProps> = ({
  services,
  onSaveService,
  onDeleteService,
  onToggleFeatured,
  onToggleStatus,
  onReorderServices,
  actionInProgress,
  availableIcons,
  settingsForm,
  setSettingsForm,
  onSaveSetting,
  settingStatusMsg,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [featuredFilter, setFeaturedFilter] = useState<'All' | 'Featured' | 'Standard'>('All');
  const [isPreviewExpanded, setIsPreviewExpanded] = useState(false);

  // Modal States
  const [serviceToDelete, setServiceToDelete] = useState<AdminContentService | null>(null);
  const [isArchiveMode, setIsArchiveMode] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Editing Draft State
  const [editingDraft, setEditingDraft] = useState<{
    id?: string;
    row?: number;
    expect?: string;
    active: boolean;
    order: number;
    name: string;
    slug: string;
    category: string;
    icon: string;
    image: string;
    alt: string;
    badge: string;
    short: string;
    long: string;
    status: 'Draft' | 'Published' | 'Archived';
    featuredOnHome: boolean;
    whatWeFixText: string;
  }>({
    active: true,
    order: 1,
    name: '',
    slug: '',
    category: 'Screen Replacement',
    icon: 'laptop_chromebook',
    image: '',
    alt: '',
    badge: 'Verified Service',
    short: '',
    long: '',
    status: 'Published',
    featuredOnHome: false,
    whatWeFixText: '',
  });

  // Extract unique categories for filter dropdown
  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    STANDARD_CATEGORIES.forEach((c) => set.add(c));
    services.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [services]);

  // Sorting: strictly sort by order ascending
  const sortedServices = useMemo(() => {
    return [...services].sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [services]);

  // Filtering
  const filteredServices = useMemo(() => {
    return sortedServices.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.short || '').toLowerCase().includes(q) ||
        (s.slug || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q) ||
        (s.id || '').toLowerCase().includes(q);

      const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;

      const currentStatus = s.status || (s.active ? 'Published' : 'Draft');
      const matchesStatus = statusFilter === 'All' || currentStatus === statusFilter;

      const isFeatured = Boolean(s.featuredOnHome);
      const matchesFeatured =
        featuredFilter === 'All' ||
        (featuredFilter === 'Featured' && isFeatured) ||
        (featuredFilter === 'Standard' && !isFeatured);

      return matchesQuery && matchesCategory && matchesStatus && matchesFeatured;
    });
  }, [sortedServices, searchQuery, categoryFilter, statusFilter, featuredFilter]);

  // KPI calculations
  const stats = useMemo(() => {
    const total = services.length;
    const published = services.filter(
      (s) => (s.status ? s.status === 'Published' : s.active)
    ).length;
    const featured = services.filter((s) => Boolean(s.featuredOnHome)).length;
    const drafts = services.filter(
      (s) => s.status === 'Draft' || (!s.status && !s.active)
    ).length;
    const archived = services.filter((s) => s.status === 'Archived').length;
    return { total, published, featured, drafts, archived };
  }, [services]);

  // Open New Service Modal
  const handleOpenNew = () => {
    const nextOrder = services.length > 0 ? Math.max(...services.map((s) => s.order || 0)) + 1 : 1;
    const nextIdNum = services.length + 1;
    const nextId = `SRV-${String(nextIdNum).padStart(3, '0')}`;

    setEditingDraft({
      id: nextId,
      active: true,
      order: nextOrder,
      name: '',
      slug: '',
      category: 'Screen Replacement',
      icon: 'laptop_chromebook',
      image: '/assets/services/screen-replacement.jpg',
      alt: 'Laptop repair service',
      badge: 'Verified Service',
      short: '',
      long: '',
      status: 'Published',
      featuredOnHome: false,
      whatWeFixText: 'Component failure, Cracked parts, Diagnostic assessment',
    });
    setIsEditing(true);
  };

  // Open Edit Service Modal
  const handleOpenEdit = (s: AdminContentService) => {
    const sStatus = (s.status as 'Draft' | 'Published' | 'Archived') || (s.active ? 'Published' : 'Draft');
    setEditingDraft({
      id: s.id,
      row: s.row,
      expect: s.slug || s.name,
      active: sStatus === 'Published',
      order: s.order || 1,
      name: s.name || '',
      slug: s.slug || '',
      category: s.category || 'Screen Replacement',
      icon: s.icon || 'laptop_chromebook',
      image: s.image || '',
      alt: s.alt || '',
      badge: s.badge || 'Verified Service',
      short: s.short || '',
      long: s.long || '',
      status: sStatus,
      featuredOnHome: Boolean(s.featuredOnHome),
      whatWeFixText: Array.isArray(s.whatWeFix) ? s.whatWeFix.join(', ') : '',
    });
    setIsEditing(true);
  };

  // Auto-generate slug from name if slug hasn't been explicitly edited
  const handleNameChange = (nameVal: string) => {
    const autoSlug = nameVal
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    setEditingDraft((prev) => ({
      ...prev,
      name: nameVal,
      slug: !prev.row && (!prev.slug || prev.slug === autoSlug.slice(0, prev.slug.length)) ? autoSlug : prev.slug,
    }));
  };

  // Save Modal
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft.name.trim()) return;

    const cleanSlug = (editingDraft.slug || editingDraft.name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const whatWeFix = editingDraft.whatWeFixText
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    const isPublished = editingDraft.status === 'Published';

    await onSaveService(
      {
        id: editingDraft.id,
        name: editingDraft.name.trim(),
        slug: cleanSlug,
        category: editingDraft.category,
        icon: editingDraft.icon,
        image: editingDraft.image.trim(),
        alt: editingDraft.alt.trim(),
        badge: editingDraft.badge.trim(),
        short: editingDraft.short.trim(),
        long: editingDraft.long.trim(),
        status: editingDraft.status,
        active: isPublished,
        featuredOnHome: Boolean(editingDraft.featuredOnHome),
        order: Number(editingDraft.order) || 1,
        whatWeFix,
      },
      editingDraft.row,
      editingDraft.expect || cleanSlug
    );

    setIsEditing(false);
  };

  // Move service up/down in order
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (!onReorderServices) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedServices.length) return;

    const list = [...sortedServices];
    const current = list[index];
    const target = list[targetIndex];

    const currentOrder = current.order || index + 1;
    const targetOrder = target.order || targetIndex + 1;

    // Swap order
    const updates = [
      { id: current.id || current.slug, order: targetOrder },
      { id: target.id || target.slug, order: currentOrder },
    ];

    await onReorderServices(updates);
  };

  return (
    <div className="space-y-5">
      {/* 1. Header Bar & Actions */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
              <Layers className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] dark:text-white tracking-tight">
                  Service Management
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Dynamic CMS
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage all repair specializations, publication status, homepage highlights, images, and directory order.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="size-4" />
            <span>Add New Service</span>
          </button>
        </div>

        {/* KPI Counter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          <div className="bg-slate-50/80 dark:bg-[#0d1626] border border-slate-200/70 dark:border-[#1e2d42] rounded-xl p-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">Total</div>
              <div className="text-lg font-extrabold text-[#0b1c30] dark:text-white leading-tight">{stats.total}</div>
            </div>
            <Layers className="size-4 text-slate-400" />
          </div>

          <div className="bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl p-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">Published</div>
              <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300 leading-tight">{stats.published}</div>
            </div>
            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
          </div>

          <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-xl p-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider">Home Featured</div>
              <div className="text-lg font-extrabold text-amber-800 dark:text-amber-300 leading-tight">{stats.featured}</div>
            </div>
            <Star className="size-4 text-amber-500 fill-amber-500" />
          </div>

          <div className="bg-slate-50/80 dark:bg-[#0d1626] border border-slate-200/70 dark:border-[#1e2d42] rounded-xl p-2.5 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">Drafts</div>
              <div className="text-lg font-extrabold text-slate-700 dark:text-slate-300 leading-tight">{stats.drafts}</div>
            </div>
            <Clock className="size-4 text-slate-400" />
          </div>

          <div className="bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 rounded-xl p-2.5 flex items-center justify-between col-span-2 sm:col-span-1">
            <div>
              <div className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400 tracking-wider">Archived</div>
              <div className="text-lg font-extrabold text-rose-800 dark:text-rose-300 leading-tight">{stats.archived}</div>
            </div>
            <Archive className="size-4 text-rose-500" />
          </div>
        </div>

        {/* Filter and Search Toolbar */}
        <div className="pt-2 border-t border-slate-100 dark:border-[#1e2d42] flex flex-col md:flex-row gap-2.5 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by service name, category, slug, or ID..."
              className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Category Filter */}
            <div className="relative flex-1 md:w-44">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
              >
                <option value="All">All Categories</option>
                {uniqueCategories.map((c) => (
                  <option key={c} value={c} className="dark:bg-[#0b111e]">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="relative flex-1 md:w-36">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            {/* Homepage Visibility Filter */}
            <div className="relative flex-1 md:w-36">
              <select
                value={featuredFilter}
                onChange={(e) => setFeaturedFilter(e.target.value as any)}
                className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
              >
                <option value="All">All Displays</option>
                <option value="Featured">Homepage Featured</option>
                <option value="Standard">Directory Only</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Public Heading & Overview Settings Form (Preserved) */}
      {onSaveSetting && (
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1e2d42] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/50 text-[#a73400] dark:text-orange-400 flex items-center justify-center shrink-0">
                <Sparkles className="size-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white">
                  Public Section Headline &amp; Overview
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Global headline and intro text displayed above the repair cards across the homepage and services portal.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPreviewExpanded(!isPreviewExpanded)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#223552] hover:bg-slate-50 dark:hover:bg-[#18263e] text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="size-3.5" />
              <span>{isPreviewExpanded ? 'Hide Live Preview' : 'Show Live Preview'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
                  className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 transition-colors"
                />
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
                  rows={2}
                  disabled={actionInProgress['setting-servicesDescription']}
                  value={settingsForm?.servicesDescription ?? (EMPTY_SETTINGS.servicesDescription || '')}
                  onChange={(e) =>
                    setSettingsForm &&
                    setSettingsForm((prev) => ({ ...prev, servicesDescription: e.target.value }))
                  }
                  placeholder="Professional laptop repairs, chip-level diagnostics, genuine spare parts..."
                  className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 transition-colors resize-y"
                />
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

          {isPreviewExpanded && (
            <div className="pt-3 border-t border-slate-100 dark:border-[#1e2d42]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-1">
                <Eye className="size-3 text-[#0059bb] dark:text-blue-400" />
                <span>Live Public Preview</span>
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

      {/* 3. Services Grid / Directory List */}
      <div className="space-y-3">
        {filteredServices.length === 0 ? (
          <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-10 text-center space-y-3">
            <div className="size-12 rounded-2xl bg-slate-100 dark:bg-[#1a283e] flex items-center justify-center mx-auto text-slate-400">
              <Layers className="size-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-[#0b1c30] dark:text-white">No services found</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                No services matched your current search and filter criteria. Try clearing your filters or create a new service.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setStatusFilter('All');
                setFeaturedFilter('All');
              }}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#223552] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#18263e] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServices.map((s, idx) => {
              const currentStatus = s.status || (s.active ? 'Published' : 'Draft');
              const isPublished = currentStatus === 'Published';
              const isArchived = currentStatus === 'Archived';
              const isFeatured = Boolean(s.featuredOnHome);
              const serviceKey = s.id || s.slug;

              return (
                <div
                  key={s.id || s.slug || idx}
                  className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-blue-300 dark:hover:border-blue-900/60 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-3.5">
                    {/* Top Row: Thumbnail + Category + Order + Status */}
                    <div className="flex items-start gap-3">
                      {/* Image Thumbnail */}
                      <div className="size-14 rounded-xl bg-slate-100 dark:bg-[#142236] border border-slate-200/80 dark:border-[#223552] overflow-hidden shrink-0 relative flex items-center justify-center">
                        {s.image ? (
                          <img
                            src={s.image}
                            alt={s.alt || s.name}
                            className="size-full object-cover"
                            onError={(e) => {
                              // Fallback on broken image
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Icon name={s.icon || 'laptop_chromebook'} className="text-xl text-[#0059bb] dark:text-blue-400" />
                        )}
                      </div>

                      {/* Header Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono tracking-wider">
                            {s.id || `SRV-${String(idx + 1).padStart(3, '0')}`}
                          </span>

                          {/* Quick Order Controls */}
                          <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-[#16233a] rounded-lg p-0.5">
                            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 px-1.5 font-mono">
                              #{s.order || idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(idx, 'up')}
                              disabled={idx === 0}
                              title="Move service up"
                              className="size-4 rounded flex items-center justify-center text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="size-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveOrder(idx, 'down')}
                              disabled={idx === sortedServices.length - 1}
                              title="Move service down"
                              className="size-4 rounded flex items-center justify-center text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="size-3" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-[10px] font-semibold text-[#0059bb] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-900/60 truncate max-w-[130px]">
                            {s.category || 'Repair Service'}
                          </span>
                          {s.badge && (
                            <span className="text-[9px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded-md border border-amber-200 dark:border-amber-900/60">
                              {s.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Service Name & Slug */}
                    <div>
                      <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                        {s.name}
                      </h3>
                      <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        <span>/services/{s.slug}</span>
                      </div>
                    </div>

                    {/* Short Description */}
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed min-h-[2rem]">
                      {s.short || 'Hardware diagnostics, genuine replacement components, and chip-level technical service.'}
                    </p>

                    {/* Status & Homepage Feature Row */}
                    <div className="pt-2 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between gap-2">
                      {/* Publication Status Selector */}
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`size-2 rounded-full ${
                            isPublished
                              ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                              : isArchived
                              ? 'bg-rose-400'
                              : 'bg-amber-400'
                          }`}
                        />
                        <select
                          value={currentStatus}
                          disabled={actionInProgress[`service-status-${serviceKey}`]}
                          onChange={(e) =>
                            onToggleStatus && onToggleStatus(s, e.target.value)
                          }
                          className={`text-[10px] font-bold rounded-lg px-2 py-1 uppercase tracking-wider border cursor-pointer focus:outline-none transition-colors ${
                            isPublished
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                              : isArchived
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/50'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
                          }`}
                        >
                          <option value="Published">Published</option>
                          <option value="Draft">Draft</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>

                      {/* Homepage Feature Toggle */}
                      <button
                        type="button"
                        onClick={() =>
                          onToggleFeatured && onToggleFeatured(s, !isFeatured)
                        }
                        disabled={actionInProgress[`service-featured-${serviceKey}`]}
                        title={
                          isFeatured
                            ? 'Featured on Homepage (Click to disable)'
                            : 'Not on Homepage (Click to feature)'
                        }
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                          isFeatured
                            ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 shadow-xs'
                            : 'bg-slate-50 dark:bg-[#142034] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-[#223552] hover:bg-slate-100 dark:hover:bg-[#1e2f4a]'
                        }`}
                      >
                        <Star
                          className={`size-3 ${
                            isFeatured ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                          }`}
                        />
                        <span>{isFeatured ? 'Home' : 'Standard'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Bottom Action Footer */}
                  <div className="pt-3 mt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between">
                    <a
                      href={`/services/${s.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400 flex items-center gap-1 transition-colors"
                    >
                      <span>Public Link</span>
                      <ExternalLink className="size-3 text-[#0059bb] dark:text-blue-400" />
                    </a>

                    <div className="flex items-center gap-1.5">
                      {/* Archive / Delete Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setServiceToDelete(s);
                          setIsArchiveMode(true);
                        }}
                        title="Archive or Delete service"
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#18263e] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="size-3.5" />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[#0059bb] dark:text-blue-300 border border-blue-200 dark:border-blue-900/50 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                      >
                        <Edit2 className="size-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Service Add / Edit Modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-2xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/50 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center">
                  <Layers className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                      {editingDraft.row ? 'Edit Service Record' : 'Create New Service'}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-200 dark:bg-[#1e2d42] text-slate-700 dark:text-slate-300">
                      {editingDraft.id || 'NEW'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saves directly to Google Sheets &amp; updates public website instantly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Service Name */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Laptop Motherboard Chip-Level Repair"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                {/* URL Slug */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    URL Slug *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">/services/</span>
                    <input
                      type="text"
                      required
                      value={editingDraft.slug}
                      onChange={(e) => setEditingDraft({ ...editingDraft, slug: e.target.value })}
                      placeholder="motherboard-repair"
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-16 pr-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 font-mono"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    list="service-category-list"
                    value={editingDraft.category}
                    onChange={(e) => setEditingDraft({ ...editingDraft, category: e.target.value })}
                    placeholder="Select or enter category..."
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                  <datalist id="service-category-list">
                    {uniqueCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                {/* Status & Homepage Visibility */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Publication Status
                  </label>
                  <select
                    value={editingDraft.status}
                    onChange={(e) =>
                      setEditingDraft({
                        ...editingDraft,
                        status: e.target.value as 'Draft' | 'Published' | 'Archived',
                        active: e.target.value === 'Published',
                      })
                    }
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Published">Published (Visible to public)</option>
                    <option value="Draft">Draft (Admin preview only)</option>
                    <option value="Archived">Archived (Delisted from portal)</option>
                  </select>
                </div>

                {/* Display Order */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Display Order (Rank)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingDraft.order}
                    onChange={(e) => setEditingDraft({ ...editingDraft, order: parseInt(e.target.value, 10) || 1 })}
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100"
                  />
                </div>

                {/* Badge Label */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={editingDraft.badge}
                    onChange={(e) => setEditingDraft({ ...editingDraft, badge: e.target.value })}
                    placeholder="e.g. Verified Service, Express 2-Hour"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100"
                  />
                </div>

                {/* Display Icon */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Material Icon Name
                  </label>
                  <select
                    value={editingDraft.icon}
                    onChange={(e) => setEditingDraft({ ...editingDraft, icon: e.target.value })}
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
                  >
                    {availableIcons.map((ic) => (
                      <option key={ic.value} value={ic.value} className="dark:bg-[#0b111e]">
                        {ic.label} ({ic.value})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Image URL & Presets */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                    Service Image Asset / URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingDraft.image}
                      onChange={(e) => setEditingDraft({ ...editingDraft, image: e.target.value })}
                      placeholder="/assets/services/screen-replacement.jpg or image URL"
                      className="flex-1 bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 font-mono"
                    />
                    {editingDraft.image && (
                      <div className="size-10 rounded-xl bg-slate-100 dark:bg-[#16233a] border border-slate-200 overflow-hidden shrink-0">
                        <img
                          src={editingDraft.image}
                          alt="preview"
                          className="size-full object-cover"
                          onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                        />
                      </div>
                    )}
                  </div>

                  {/* Preset Image Quick Selector */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      <ImageIcon className="size-3" /> Quick Presets:
                    </span>
                    {PRESET_SERVICE_IMAGES.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setEditingDraft({ ...editingDraft, image: preset.url })}
                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                          editingDraft.image === preset.url
                            ? 'bg-blue-50 dark:bg-blue-950/80 text-[#0059bb] dark:text-blue-300 border-blue-300 dark:border-blue-700 font-bold'
                            : 'bg-slate-50 dark:bg-[#142034] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-[#223552] hover:bg-slate-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Image Alt Text */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Image Alternative Text (SEO &amp; Accessibility)
                  </label>
                  <input
                    type="text"
                    value={editingDraft.alt}
                    onChange={(e) => setEditingDraft({ ...editingDraft, alt: e.target.value })}
                    placeholder="e.g. Technician replacing laptop screen at IT KINGDOM workshop"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100"
                  />
                </div>

                {/* Short Description */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Short Summary (Hero Cards &amp; Directory Overview) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={editingDraft.short}
                    onChange={(e) => setEditingDraft({ ...editingDraft, short: e.target.value })}
                    placeholder="Brief 1-2 sentence description shown on service cards and directory lists..."
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                  />
                </div>

                {/* What We Fix */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    What We Fix / Common Issues (Comma or newline separated)
                  </label>
                  <input
                    type="text"
                    value={editingDraft.whatWeFixText}
                    onChange={(e) => setEditingDraft({ ...editingDraft, whatWeFixText: e.target.value })}
                    placeholder="e.g. Broken display glass, Vertical lines, Backlight failure, Touch issue"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100"
                  />
                </div>

                {/* Detailed Description */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Detailed Service Content (Rendered on Service Detail Screen)
                  </label>
                  <textarea
                    rows={4}
                    value={editingDraft.long}
                    onChange={(e) => setEditingDraft({ ...editingDraft, long: e.target.value })}
                    placeholder="Comprehensive explanation of diagnostic protocols, turnaround time, equipment used, and warranty..."
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 font-mono text-[11px]"
                  />
                </div>

                {/* Homepage Visibility Checkbox */}
                <div className="sm:col-span-2 pt-1 border-t border-slate-100 dark:border-[#1e2d42]">
                  <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingDraft.featuredOnHome}
                      onChange={(e) => setEditingDraft({ ...editingDraft, featuredOnHome: e.target.checked })}
                      className="size-4 rounded border-slate-300 text-[#0059bb] focus:ring-blue-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-bold text-[#0b1c30] dark:text-white flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-500 text-amber-500" />
                        Feature in Homepage Service Section
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        When enabled, this service appears in the 6-slot repair carousel on the IT KINGDOM homepage.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Modal Buttons Footer */}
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
                        if (target) {
                          setServiceToDelete(target);
                          setIsArchiveMode(true);
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Archive / Delete</span>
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

      {/* 5. Delete & Archive Confirmation Dialog */}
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
              <div
                className={`size-11 rounded-2xl border flex items-center justify-center shrink-0 ${
                  isArchiveMode
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50 text-amber-600'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-600'
                }`}
              >
                {isArchiveMode ? <Archive className="size-5" /> : <AlertTriangle className="size-5" />}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  {isArchiveMode ? 'Archive Service' : 'Permanently Delete Service'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isArchiveMode
                    ? 'Removes service from public website while safely preserving customer records.'
                    : 'Irreversible deletion from database.'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">Selected service:</div>
              <div className="font-bold text-[#0b1c30] dark:text-white text-sm">{serviceToDelete.name}</div>
              <div className="font-mono text-slate-400 dark:text-slate-500 text-[10px]">
                {serviceToDelete.id || 'SRV'} &bull; /services/{serviceToDelete.slug}
              </div>
            </div>

            {/* Toggle Archive Mode vs Permanent Delete */}
            <div className="flex rounded-xl bg-slate-100 dark:bg-[#142034] p-1 text-xs">
              <button
                type="button"
                onClick={() => setIsArchiveMode(true)}
                className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  isArchiveMode
                    ? 'bg-white dark:bg-[#1c2c46] text-[#0059bb] dark:text-blue-300 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                Soft Archive (Recommended)
              </button>
              <button
                type="button"
                onClick={() => setIsArchiveMode(false)}
                className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  !isArchiveMode
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'text-slate-500 hover:text-rose-600 dark:text-slate-400'
                }`}
              >
                Permanent Delete
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isArchiveMode
                ? 'Archiving marks this service as archived. It will immediately vanish from all public pages, the homepage carousel, and customer booking forms. Historical bench jobs and enquiry records will stay intact.'
                : 'Permanent delete will physically purge this service from the catalog and Google Sheet. Historical references may lose their service link.'}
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
                    await onDeleteService(serviceToDelete, isArchiveMode);
                    setServiceToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className={`px-4 py-2 rounded-xl disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors ${
                  isArchiveMode ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isArchiveMode ? <Archive className="size-3.5" /> : <Trash2 className="size-3.5" />}
                <span>
                  {isDeleting
                    ? isArchiveMode
                      ? 'Archiving...'
                      : 'Deleting...'
                    : isArchiveMode
                    ? 'Archive Service'
                    : 'Delete Service'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardServicesView;
