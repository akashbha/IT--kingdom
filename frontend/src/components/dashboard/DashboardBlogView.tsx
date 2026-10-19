import React, { useState } from 'react';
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
} from 'lucide-react';
import { AdminContentPost } from '../../services/sheetService';
import { SafeMarkdown } from '../SafeMarkdown';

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
    }>
  >;
  onSavePost: (draft: any, status?: 'Draft' | 'Published' | 'Archived') => Promise<void>;
  onDeletePost?: (post: AdminContentPost) => Promise<void>;
  onToggleStatus?: (post: AdminContentPost, status: 'Draft' | 'Published' | 'Archived') => Promise<void>;
  actionInProgress: Record<string, boolean>;
  isLoadingFullPost?: boolean;
}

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
  const [bodyTab, setBodyTab] = useState<'write' | 'preview'>('write');
  const [postToDelete, setPostToDelete] = useState<AdminContentPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredPosts = posts.filter((p) => {
    const matchesStatus =
      statusFilter === 'All' ||
      (p.status || '').toLowerCase() === statusFilter.toLowerCase();

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.slug || '').toLowerCase().includes(q) ||
      (p.summary || '').toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center shrink-0">
              <BookOpen className="size-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight">
                Technical Guides &amp; Blog Knowledge Base
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Engineering diagnostic tutorials, micro-soldering writeups, and customer guides.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNewPost}
            className="px-3.5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="size-4" />
            <span>Write New Article</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, category, or slug..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {['All', 'Published', 'Draft', 'Archived'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  statusFilter === st
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Articles List */}
      <div className="space-y-3">
        {filteredPosts.map((p) => (
          <div
            key={p.row || p.slug}
            className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-[#0b1c30] text-sm group-hover:text-[#0059bb] transition-colors">
                  {p.title}
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                    (p.status || '').toLowerCase() === 'published'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : (p.status || '').toLowerCase() === 'draft'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {p.status || 'Draft'}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold border border-slate-200">
                  {p.category || 'Diagnostics'}
                </span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {p.summary || 'Technical guide on hardware isolation protocols and repair steps.'}
              </p>

              <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                <span className="font-mono">/blog/{p.slug}</span>
                <span>·</span>
                <span>{p.date || 'Recent'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onToggleStatus && (
                <select
                  value={p.status || 'Draft'}
                  onChange={(e) => onToggleStatus(p, e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 cursor-pointer focus:outline-none focus:border-[#0059bb]"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
              )}

              <a
                href={`/blog/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>Live</span>
                <ExternalLink className="size-3 text-[#0059bb]" />
              </a>

              <button
                type="button"
                onClick={() => setPostToDelete(p)}
                title="Delete article"
                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
              >
                <Trash2 className="size-3.5 text-rose-600" />
              </button>

              <button
                type="button"
                onClick={() => onEditPost(p)}
                className="px-3 py-1.5 rounded-lg bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Edit2 className="size-3.5" />
                <span>Edit Post</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Post Editor Drawer / Modal */}
      {isEditingPost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditingPost(false);
          }}
        >
          <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-50 border border-blue-200 text-[#0059bb] flex items-center justify-center">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    {postDraft.row ? 'Edit Technical Guide' : 'Compose Technical Guide'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Full Markdown support with live preview. Syncs to Google Sheet and website.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingPost(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Post Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={postDraft.title}
                    onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                    placeholder="e.g. MacBook Logic Board Diagnostic Protocol"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={postDraft.slug}
                    onChange={(e) => setPostDraft({ ...postDraft, slug: e.target.value })}
                    placeholder="macbook-logic-board-protocol"
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={postDraft.category}
                    onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })}
                    placeholder="Laptop Repair, Diagnostics..."
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Excerpt / Short Summary
                  </label>
                  <textarea
                    rows={2}
                    value={postDraft.summary}
                    onChange={(e) => setPostDraft({ ...postDraft, summary: e.target.value })}
                    placeholder="Brief 1-2 sentence preview shown on blog index..."
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0059bb] focus:bg-white"
                  />
                </div>

                {/* Markdown Editor Tabs */}
                <div className="col-span-2 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Article Body (Markdown)
                    </span>
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setBodyTab('write')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                          bodyTab === 'write' ? 'bg-[#0059bb] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setBodyTab('preview')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                          bodyTab === 'preview' ? 'bg-[#0059bb] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Preview
                      </button>
                    </div>
                  </div>

                  {bodyTab === 'write' ? (
                    <textarea
                      rows={10}
                      value={postDraft.body}
                      onChange={(e) => setPostDraft({ ...postDraft, body: e.target.value })}
                      placeholder="# Article Heading&#10;&#10;Detailed engineering steps and guidelines..."
                      className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-3 text-xs text-[#0b1c30] font-mono focus:outline-none focus:border-[#0059bb] focus:bg-white"
                    />
                  ) : (
                    <div className="w-full bg-slate-50/60 border border-slate-200 rounded-xl p-4 min-h-[200px] max-h-[300px] overflow-y-auto prose prose-sm text-slate-800">
                      <SafeMarkdown content={postDraft.body || '*No content written yet.*'} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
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
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete Article</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingPost(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => onSavePost({ ...postDraft, status: 'Draft' }, 'Draft')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => onSavePost({ ...postDraft, status: 'Published' }, 'Published')}
                  className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] disabled:opacity-50 text-white font-bold flex items-center gap-2 text-xs shadow-xs cursor-pointer"
                >
                  <Save className="size-4" />
                  <span>{actionInProgress['save-post'] ? 'Publishing...' : 'Publish Live'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {postToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setPostToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30]">
                  Confirm Article Deletion
                </h3>
                <p className="text-xs text-slate-500">
                  This action removes the article from the knowledge base.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-slate-500 text-[11px]">Article to be deleted:</div>
              <div className="font-bold text-[#0b1c30] text-sm">{postToDelete.title}</div>
              <div className="font-mono text-slate-400 text-[10px]">/blog/{postToDelete.slug}</div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this technical article? It will be permanently deleted from the database and Google Sheet CMS, and immediately removed from the public website.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPostToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer disabled:opacity-50"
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
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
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
