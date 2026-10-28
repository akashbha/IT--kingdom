import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Edit2,
  Trash2,
  FileText,
  Clock,
  Save,
  X,
  ExternalLink,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Download,
  Calendar,
  User,
  Tag,
  Globe,
  Share2,
  Sparkles,
  Layers,
  ArrowUpDown,
  Check,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { AdminContentPost } from '../../services/sheetService';
import { BlogRichTextEditor } from './BlogRichTextEditor';
import { BlogImagePickerModal, ImageInsertData } from './BlogImagePickerModal';
import { BlogPostPreviewModal } from './BlogPostPreviewModal';
import { generateBlogPdf, openPrintDialog } from '../../services/blogPdfService';

interface DashboardBlogViewProps {
  posts: AdminContentPost[];
  onOpenNewPost: () => void;
  onEditPost: (post: AdminContentPost) => void;
  isEditingPost: boolean;
  setIsEditingPost: (val: boolean) => void;
  postDraft: {
    row?: number;
    expect?: string;
    title: string;
    slug: string;
    category: string;
    summary: string;
    image: string;
    body: string;
    status: string;
    date: string;
    author?: string;
    authorRole?: string;
    seoTitle?: string;
    metaDescription?: string;
    socialImage?: string;
    tags?: string;
  };
  setPostDraft: React.Dispatch<
    React.SetStateAction<{
      row?: number;
      expect?: string;
      title: string;
      slug: string;
      category: string;
      summary: string;
      image: string;
      body: string;
      status: string;
      date: string;
      author?: string;
      authorRole?: string;
      seoTitle?: string;
      metaDescription?: string;
      socialImage?: string;
      tags?: string;
    }>
  >;
  onSavePost: (draft: any, status?: 'Draft' | 'Published' | 'Archived') => Promise<void>;
  onDeletePost?: (post: AdminContentPost) => Promise<void>;
  onToggleStatus?: (post: AdminContentPost, status: 'Draft' | 'Published' | 'Archived') => Promise<void>;
  actionInProgress: Record<string, boolean>;
  isLoadingFullPost?: boolean;
}

const CATEGORY_SUGGESTIONS = [
  'Laptop Repair',
  'Motherboard Diagnostics',
  'Screen & Hinge Repair',
  'Thermal Servicing',
  'Battery & Power',
  'Data Recovery',
  'Enterprise IT & AMC',
  'Workstation Builds',
];

export const DashboardBlogView: React.FC<DashboardBlogViewProps> = ({
  posts,
  onOpenNewPost,
  onEditPost,
  isEditingPost,
  setIsEditingPost,
  postDraft,
  setPostDraft,
  onSavePost,
  onDeletePost,
  onToggleStatus,
  actionInProgress,
  isLoadingFullPost = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'updated'>('newest');
  const [editorTab, setEditorTab] = useState<'content' | 'seo'>('content');

  // Modals state
  const [isCoverImagePickerOpen, setIsCoverImagePickerOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<AdminContentPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // PDF Export states
  const [pdfGeneratingSlug, setPdfGeneratingSlug] = useState<string | null>(null);
  const [pdfStatusMessage, setPdfStatusMessage] = useState<string | null>(null);

  // Statistics
  const stats = useMemo(() => {
    const total = posts.length;
    const published = posts.filter((p) => (p.status || '').toLowerCase() === 'published').length;
    const drafts = posts.filter((p) => (p.status || '').toLowerCase() === 'draft').length;
    const archived = posts.filter((p) => (p.status || '').toLowerCase() === 'archived').length;
    return { total, published, drafts, archived };
  }, [posts]);

  // Unique categories for filter
  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    });
    return ['All', ...Array.from(set)];
  }, [posts]);

  // Filtered & Sorted posts
  const filteredPosts = useMemo(() => {
    return posts
      .filter((p) => {
        const matchesStatus =
          statusFilter === 'All' ||
          (p.status || '').toLowerCase() === statusFilter.toLowerCase();

        const matchesCategory =
          categoryFilter === 'All' ||
          (p.category || '').toLowerCase() === categoryFilter.toLowerCase();

        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          (p.title || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.slug || '').toLowerCase().includes(q) ||
          (p.summary || '').toLowerCase().includes(q);

        return matchesStatus && matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return (b.date || '') > (a.date || '') ? 1 : -1;
        }
        if (sortBy === 'oldest') {
          return (a.date || '') > (b.date || '') ? 1 : -1;
        }
        if (sortBy === 'updated') {
          return (b.updated || '') > (a.updated || '') ? 1 : -1;
        }
        if (sortBy === 'title') {
          return (a.title || '').localeCompare(b.title || '');
        }
        return 0;
      });
  }, [posts, statusFilter, categoryFilter, searchQuery, sortBy]);

  // Auto-generate slug from title
  const handleAutoSlug = () => {
    if (!postDraft.title.trim()) return;
    const generated = postDraft.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
    setPostDraft((prev) => ({ ...prev, slug: generated }));
  };

  // Cover image selected handler
  const handleCoverImageSelected = (img: ImageInsertData) => {
    setPostDraft((prev) => ({
      ...prev,
      image: img.url,
      socialImage: prev.socialImage || img.url,
    }));
  };

  // Trigger PDF Generation
  const handleExportPdf = async (postToExport: {
    title: string;
    slug: string;
    category: string;
    summary?: string;
    body?: string;
    date?: string;
    author?: string;
    image?: string;
    updated?: string;
  }) => {
    setPdfGeneratingSlug(postToExport.slug || 'draft');
    setPdfStatusMessage('Initializing PDF engine...');

    const res = await generateBlogPdf(
      {
        title: postToExport.title,
        slug: postToExport.slug,
        category: postToExport.category,
        summary: postToExport.summary,
        body: postToExport.body || '',
        date: postToExport.date,
        author: postToExport.author,
        image: postToExport.image,
        updated: postToExport.updated,
      },
      null,
      (msg) => setPdfStatusMessage(msg)
    );

    if (!res.ok) {
      alert(`PDF Export Failed: ${res.error}`);
    }

    setPdfGeneratingSlug(null);
    setPdfStatusMessage(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner / Knowledge Base Header */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/90 dark:border-[#1e2d42] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
              <BookOpen className="size-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0059bb] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-900/50">
                  Content Management
                </span>
                <span className="text-slate-400 text-xs">/</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Blog Manager</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0b1c30] dark:text-white tracking-tight mt-0.5">
                Technical Guides &amp; Blog Knowledge Base
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Rich-text editor, Google Sheets synchronization, live previews, and authorized PDF exports.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={onOpenNewPost}
              className="px-4 py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer hover:shadow-md"
            >
              <Plus className="size-4" />
              <span>Write New Article</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 dark:border-[#1e2d42]">
          <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-[#152238] border border-slate-200/80 dark:border-[#1e2d42]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Articles</span>
            <div className="text-lg font-extrabold text-[#0b1c30] dark:text-white mt-0.5">{stats.total}</div>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Published Live</span>
            <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300 mt-0.5">{stats.published}</div>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Offline Drafts</span>
            <div className="text-lg font-extrabold text-amber-800 dark:text-amber-300 mt-0.5">{stats.drafts}</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-[#18263e] border border-slate-200/80 dark:border-[#223552]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Archived</span>
            <div className="text-lg font-extrabold text-slate-700 dark:text-slate-300 mt-0.5">{stats.archived}</div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="pt-2 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by article title, category, summary, or slug..."
              className="w-full bg-slate-50 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Pills */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#142034] p-1 rounded-xl border border-slate-200/80 dark:border-[#1e2d42]">
              {['All', 'Published', 'Draft', 'Archived'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#0059bb] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 cursor-pointer"
            >
              <option value="newest" className="dark:bg-[#0b111e]">Sort: Newest Date</option>
              <option value="oldest" className="dark:bg-[#0b111e]">Sort: Oldest Date</option>
              <option value="updated" className="dark:bg-[#0b111e]">Sort: Last Updated</option>
              <option value="title" className="dark:bg-[#0b111e]">Sort: Title (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* PDF Export Floating Progress Toast */}
      {pdfStatusMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0b1c30] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <Loader2 className="size-4 animate-spin text-[#0059bb]" />
          <div>
            <div className="text-xs font-bold">Exporting Branded PDF</div>
            <div className="text-[11px] text-slate-300">{pdfStatusMessage}</div>
          </div>
        </div>
      )}

      {/* Articles Cards List */}
      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <div className="bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl p-12 text-center space-y-3 shadow-xs">
            <div className="size-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center mx-auto">
              <FileText className="size-7" />
            </div>
            <h3 className="font-extrabold text-base text-[#0b1c30] dark:text-white">No Articles Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {searchQuery || statusFilter !== 'All'
                ? 'No blog posts match your current search criteria. Try clearing the search or status filters.'
                : 'Get started by publishing your first technical guide or laptop diagnostic protocol.'}
            </p>
            <button
              type="button"
              onClick={onOpenNewPost}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Compose First Guide</span>
            </button>
          </div>
        ) : (
          filteredPosts.map((p) => {
            const isPublished = (p.status || '').toLowerCase() === 'published';
            const isDraft = (p.status || '').toLowerCase() === 'draft';
            const isArchived = (p.status || '').toLowerCase() === 'archived';
            const isPdfExporting = pdfGeneratingSlug === p.slug;

            return (
              <div
                key={p.row || p.slug}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/90 dark:border-[#1e2d42] hover:border-slate-300 dark:hover:border-[#2a3e5c] rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                {/* Article Info */}
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#0b1c30] dark:text-white text-sm group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                      {p.title}
                    </span>

                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                        isPublished
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                          : isDraft
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/60'
                          : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#223552]'
                      }`}
                    >
                      {p.status || 'Draft'}
                    </span>

                    <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-blue-300 text-[10px] font-semibold border border-blue-100 dark:border-blue-900/40">
                      {p.category || 'Diagnostics'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {p.summary || 'Technical hardware guide and diagnostic walk-through for Bengaluru technicians and clients.'}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500 pt-0.5 flex-wrap">
                    <span className="font-mono text-slate-500 dark:text-slate-400">/blog/{p.slug}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" />
                      <span>Published: {p.date || 'Draft'}</span>
                    </span>
                    {p.updated && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          <span>Updated: {p.updated}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions Group */}
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {/* Status Toggle Dropdown */}
                  {onToggleStatus && (
                    <select
                      value={p.status || 'Draft'}
                      onChange={(e) => onToggleStatus(p, e.target.value as any)}
                      className="bg-slate-50 dark:bg-[#18263e] border border-slate-200 dark:border-[#223552] rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 font-semibold"
                    >
                      <option value="Published" className="dark:bg-[#18263e]">Published</option>
                      <option value="Draft" className="dark:bg-[#18263e]">Draft</option>
                      <option value="Archived" className="dark:bg-[#18263e]">Archived</option>
                    </select>
                  )}

                  {/* PDF Download Button */}
                  <button
                    type="button"
                    disabled={isPdfExporting}
                    onClick={() => handleExportPdf(p)}
                    title="Export article as formatted PDF (Admin Only)"
                    className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#18263e] hover:bg-slate-100 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isPdfExporting ? (
                      <Loader2 className="size-3.5 animate-spin text-[#0059bb] dark:text-blue-400" />
                    ) : (
                      <Download className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                    )}
                    <span>PDF</span>
                  </button>

                  {/* Public Live View */}
                  {isPublished ? (
                    <a
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#18263e] hover:bg-slate-100 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <span>Live</span>
                      <ExternalLink className="size-3 text-[#0059bb] dark:text-blue-400" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEditPost(p)}
                      title="Draft article is hidden from public website"
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50 text-xs font-semibold flex items-center gap-1 opacity-80 cursor-pointer"
                    >
                      <Eye className="size-3" />
                      <span>Preview</span>
                    </button>
                  )}

                  {/* Edit Post Button */}
                  <button
                    type="button"
                    onClick={() => onEditPost(p)}
                    className="px-3 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="size-3.5" />
                    <span>Edit Post</span>
                  </button>

                  {/* Delete Post Button */}
                  {onDeletePost && (
                    <button
                      type="button"
                      onClick={() => setPostToDelete(p)}
                      title="Delete article from database"
                      className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5 text-rose-600 dark:text-rose-400" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================
          FULL BLOG POST EDITOR MODAL / DRAWER
          ======================================================== */}
      {isEditingPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditingPost(false);
          }}
        >
          <div className="w-full max-w-5xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[94vh] animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-[#1e2d42] bg-slate-50/80 dark:bg-[#142034] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    {postDraft.row ? 'Edit Technical Article' : 'Compose Technical Article'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Rich-text document editor with real-time formatting. Synchronizes to Google Sheets database.
                  </p>
                </div>
              </div>

              {/* Tab Selector: Content vs SEO */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] p-1 rounded-xl shadow-xs">
                  <button
                    type="button"
                    onClick={() => setEditorTab('content')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      editorTab === 'content'
                        ? 'bg-[#0059bb] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Article Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab('seo')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      editorTab === 'seo'
                        ? 'bg-[#0059bb] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Globe className="size-3.5" />
                    <span>SEO &amp; Meta</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingPost(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#18263e] transition-colors cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Form Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
              {isLoadingFullPost && (
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-300 text-xs flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin shrink-0" />
                  <span>Loading complete article body from Google Sheets database...</span>
                </div>
              )}

              {editorTab === 'content' ? (
                <div className="space-y-4">
                  {/* Title and Slug */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                        Post Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={postDraft.title}
                        onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                        placeholder="e.g. MacBook Logic Board Diagnostic Protocol & Power Rail Isolation"
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2.5 text-xs text-[#0b1c30] dark:text-slate-100 font-semibold placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e] transition-colors"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                          URL Slug *
                        </label>
                        <button
                          type="button"
                          onClick={handleAutoSlug}
                          className="text-[10px] text-[#0059bb] dark:text-blue-400 hover:underline font-bold cursor-pointer"
                        >
                          Auto-generate
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={postDraft.slug}
                        onChange={(e) => setPostDraft({ ...postDraft, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                        placeholder="macbook-logic-board-diagnostics"
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2.5 text-xs text-[#0b1c30] dark:text-slate-100 font-mono placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />
                    </div>
                  </div>

                  {/* Category & Excerpt */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                        Category
                      </label>
                      <input
                        type="text"
                        value={postDraft.category}
                        onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })}
                        placeholder="e.g. Laptop Repair, Diagnostics"
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />

                      {/* Quick Category Chips */}
                      <div className="flex items-center gap-1 flex-wrap mt-2">
                        {CATEGORY_SUGGESTIONS.slice(0, 4).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setPostDraft({ ...postDraft, category: cat })}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-600 dark:text-slate-300 text-[10px] font-semibold cursor-pointer transition-colors"
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                          Excerpt / Summary
                        </label>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          {(postDraft.summary || '').length} / 300 chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={300}
                        value={postDraft.summary}
                        onChange={(e) => setPostDraft({ ...postDraft, summary: e.target.value })}
                        placeholder="Brief 1-2 sentence preview shown on blog cards and search results..."
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />
                    </div>
                  </div>

                  {/* Featured Cover Image */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                        Featured Cover Image
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCoverImagePickerOpen(true)}
                        className="text-xs text-[#0059bb] dark:text-blue-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon className="size-3.5" />
                        <span>Select from Media Gallery / Presets</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={postDraft.image}
                        onChange={(e) => setPostDraft({ ...postDraft, image: e.target.value })}
                        placeholder="https://example.com/assets/laptop-repair.jpg"
                        className="flex-1 bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />
                      {postDraft.image && (
                        <button
                          type="button"
                          onClick={() => setPostDraft({ ...postDraft, image: '' })}
                          className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {postDraft.image && (
                      <div className="w-full h-32 rounded-2xl bg-slate-100 dark:bg-[#0b111e] border border-slate-200 dark:border-[#1e2d42] overflow-hidden relative mt-1">
                        <img
                          src={postDraft.image}
                          alt="Cover thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Rich-Text Document Editor */}
                  <div className="space-y-1.5 pt-2">
                    <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                      Article Body (Rich-Text Editor) *
                    </label>
                    <BlogRichTextEditor
                      value={postDraft.body || ''}
                      onChange={(newBody) => setPostDraft((prev) => ({ ...prev, body: newBody }))}
                      minHeight="340px"
                    />
                  </div>
                </div>
              ) : (
                /* Tab 2: SEO & Meta Settings */
                <div className="space-y-4 max-w-2xl">
                  <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/50 text-[#004ca0] dark:text-blue-300 space-y-1">
                    <div className="font-bold text-xs flex items-center gap-1.5">
                      <Globe className="size-4 text-[#0059bb] dark:text-blue-400" />
                      <span>Search Engine Optimization &amp; Social Previews</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-blue-900/80 dark:text-blue-200/80">
                      Configure title tags, meta descriptions, and Open Graph attributes for prominent Google search rankings and social previews.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      SEO Title (Optional Override)
                    </label>
                    <input
                      type="text"
                      value={postDraft.seoTitle || ''}
                      onChange={(e) => setPostDraft({ ...postDraft, seoTitle: e.target.value })}
                      placeholder={postDraft.title || 'e.g. Laptop Motherboard Repair in Bengaluru | IT Kingdom'}
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                    />
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                      Recommended 50–60 characters. Appended with &quot; | IT Kingdom&quot; if left empty.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                        SEO Meta Description
                      </label>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {(postDraft.metaDescription || postDraft.summary || '').length} / 160 chars
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={160}
                      value={postDraft.metaDescription || ''}
                      onChange={(e) => setPostDraft({ ...postDraft, metaDescription: e.target.value })}
                      placeholder={postDraft.summary || 'Concise explanation of hardware diagnostics, repair steps, and service areas across Bengaluru...'}
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                        Author Name
                      </label>
                      <input
                        type="text"
                        value={postDraft.author || ''}
                        onChange={(e) => setPostDraft({ ...postDraft, author: e.target.value })}
                        placeholder="IT Kingdom Technical Team"
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                        Author Role / Team
                      </label>
                      <input
                        type="text"
                        value={postDraft.authorRole || ''}
                        onChange={(e) => setPostDraft({ ...postDraft, authorRole: e.target.value })}
                        placeholder="Hardware Support Staff"
                        className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Tags (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={postDraft.tags || ''}
                      onChange={(e) => setPostDraft({ ...postDraft, tags: e.target.value })}
                      placeholder="laptop repair, motherboard, chip-level, kengeri, bengaluru"
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Social Sharing Image URL (Open Graph)
                    </label>
                    <input
                      type="url"
                      value={postDraft.socialImage || ''}
                      onChange={(e) => setPostDraft({ ...postDraft, socialImage: e.target.value })}
                      placeholder={postDraft.image || 'https://itkingdom.in/og-image.jpg'}
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Bottom Actions Bar */}
            <div className="p-4 border-t border-slate-200 dark:border-[#1e2d42] bg-slate-50/90 dark:bg-[#142034] flex flex-wrap items-center justify-between gap-3">
              <div>
                {postDraft.row && onDeletePost && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingPost(false);
                      const target = posts.find(
                        (x) => x.row === postDraft.row || x.slug === postDraft.slug
                      );
                      if (target) setPostToDelete(target);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete Article</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap ml-auto">
                {/* Download PDF Button */}
                <button
                  type="button"
                  onClick={() => handleExportPdf(postDraft)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#18263e] hover:bg-slate-50 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Download className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                  <span>Download PDF</span>
                </button>

                {/* Live Preview Button */}
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#18263e] hover:bg-slate-50 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Eye className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditingPost(false)}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-[#18263e] border border-slate-200 dark:border-[#223552] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#203452] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>

                {/* Save Draft */}
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => {
                    const finalSlug =
                      postDraft.slug?.trim() ||
                      postDraft.title
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-+|-+$/g, '')
                        .slice(0, 80);
                    onSavePost({ ...postDraft, slug: finalSlug, status: 'Draft' }, 'Draft');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#18263e] hover:bg-slate-50 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#223552] font-semibold text-xs cursor-pointer shadow-xs disabled:opacity-50 transition-colors"
                >
                  Save Draft
                </button>

                {/* Publish Live */}
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => {
                    if (!postDraft.title.trim()) {
                      alert('Please enter an article title before publishing.');
                      return;
                    }
                    if (!postDraft.body || postDraft.body.length < 20) {
                      alert('Article body must be at least 20 characters before publishing.');
                      return;
                    }
                    const finalSlug =
                      postDraft.slug?.trim() ||
                      postDraft.title
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-+|-+$/g, '')
                        .slice(0, 80);
                    onSavePost({ ...postDraft, slug: finalSlug, status: 'Published' }, 'Published');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 text-xs shadow-xs cursor-pointer transition-colors"
                >
                  {actionInProgress['save-post'] ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  <span>{actionInProgress['save-post'] ? 'Publishing...' : 'Publish Live'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cover Image Picker Modal */}
      <BlogImagePickerModal
        isOpen={isCoverImagePickerOpen}
        onClose={() => setIsCoverImagePickerOpen(false)}
        onSelectImage={handleCoverImageSelected}
        title="Select Cover Image"
        isCoverImage={true}
      />

      {/* Article Responsive Preview Modal */}
      <BlogPostPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        post={postDraft}
        onSaveAsDraft={() => {
          setIsPreviewModalOpen(false);
          onSavePost({ ...postDraft, status: 'Draft' }, 'Draft');
        }}
        onPublishLive={() => {
          setIsPreviewModalOpen(false);
          const finalSlug =
                      postDraft.slug?.trim() ||
                      postDraft.title
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-+|-+$/g, '')
                        .slice(0, 80);
                    onSavePost({ ...postDraft, slug: finalSlug, status: 'Published' }, 'Published');
        }}
        onDownloadPdf={() => handleExportPdf(postDraft)}
        isSaving={actionInProgress['save-post']}
      />

      {/* Delete Confirmation Modal */}
      {postToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setPostToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  Confirm Article Deletion
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action removes the article from the knowledge base.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">Article to be deleted:</div>
              <div className="font-bold text-[#0b1c30] dark:text-white text-sm">{postToDelete.title}</div>
              <div className="font-mono text-slate-400 dark:text-slate-500 text-[10px]">/blog/{postToDelete.slug}</div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to delete this technical article? It will be permanently removed from Google Sheets and immediately unpublished from the public website.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#1e2d42]">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPostToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-[#223552] cursor-pointer disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  if (!onDeletePost) return;
                  setIsDeleting(true);
                  try {
                    await onDeletePost(postToDelete);
                    setPostToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Article'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardBlogView;
