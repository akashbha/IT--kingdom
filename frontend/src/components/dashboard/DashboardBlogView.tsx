import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Edit2,
  FileText,
  Clock,
  Save,
  X,
  ExternalLink,
  Eye,
  CheckCircle2,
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
  onSavePost: (status: 'Draft' | 'Published' | 'Archived') => Promise<void>;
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
  actionInProgress,
  isLoadingFullPost = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [bodyTab, setBodyTab] = useState<'write' | 'preview'>('write');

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
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <BookOpen className="size-5 text-indigo-400" />
              <span>Technical Guides &amp; Blog Knowledge Base</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Engineering diagnostic tutorials, micro-soldering writeups, and customer guides.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewPost}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="size-4" />
            <span>Write New Article</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-[#182a45]">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, category, or slug..."
              className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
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
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#102038] text-slate-400 hover:text-white hover:bg-[#162c4d]'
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
            className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#2b4c7c] rounded-2xl p-4 sm:p-5 shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white text-sm group-hover:text-indigo-300 transition-colors">
                  {p.title}
                </span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                    (p.status || '').toLowerCase() === 'published'
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                      : (p.status || '').toLowerCase() === 'draft'
                      ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {p.status || 'Draft'}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#10233e] text-slate-400 text-[10px] font-medium border border-[#1c395e]">
                  {p.category || 'Diagnostics'}
                </span>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2">
                {p.summary || 'Technical guide on hardware isolation protocols and repair steps.'}
              </p>

              <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                <span className="font-mono">/blog/{p.slug}</span>
                <span>·</span>
                <span>{p.date || 'Recent'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`/blog/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] text-slate-300 hover:text-white border border-[#203b68] text-xs font-semibold flex items-center gap-1.5"
              >
                <span>Live</span>
                <ExternalLink className="size-3 text-blue-400" />
              </a>

              <button
                type="button"
                onClick={() => onEditPost(p)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditingPost(false);
          }}
        >
          <div className="w-full max-w-3xl bg-[#0b1c34] border border-[#233a5e] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-[#1e3455] flex items-center justify-between bg-[#081528]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {postDraft.row ? 'Edit Technical Guide' : 'Compose Technical Guide'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Full Markdown support with live preview. Syncs to Google Sheet and website.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingPost(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Post Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={postDraft.title}
                    onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                    placeholder="e.g. MacBook Logic Board Diagnostic Protocol"
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={postDraft.slug}
                    onChange={(e) => setPostDraft({ ...postDraft, slug: e.target.value })}
                    placeholder="macbook-logic-board-protocol"
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={postDraft.category}
                    onChange={(e) => setPostDraft({ ...postDraft, category: e.target.value })}
                    placeholder="Laptop Repair, Diagnostics..."
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Excerpt / Short Summary
                  </label>
                  <textarea
                    rows={2}
                    value={postDraft.summary}
                    onChange={(e) => setPostDraft({ ...postDraft, summary: e.target.value })}
                    placeholder="Brief 1-2 sentence preview shown on blog index..."
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Markdown Editor Tabs */}
                <div className="col-span-2 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#1b2e4b] pb-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Article Body (Markdown)
                    </span>
                    <div className="flex items-center gap-1 bg-[#081528] p-1 rounded-lg border border-[#1d3354]">
                      <button
                        type="button"
                        onClick={() => setBodyTab('write')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold ${
                          bodyTab === 'write' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setBodyTab('preview')}
                        className={`px-3 py-1 rounded-md text-xs font-semibold ${
                          bodyTab === 'preview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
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
                      className="w-full bg-[#081528] border border-[#203759] rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <div className="w-full bg-[#081528] border border-[#203759] rounded-xl p-4 min-h-[200px] max-h-[300px] overflow-y-auto prose prose-invert prose-sm text-slate-200">
                      <SafeMarkdown content={postDraft.body || '*No content written yet.*'} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 border-t border-[#1e3455] bg-[#081528] flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsEditingPost(false)}
                className="px-4 py-2 rounded-xl bg-[#142847] text-slate-300 hover:text-white"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => onSavePost('Draft')}
                  className="px-3.5 py-2 rounded-xl bg-[#142847] hover:bg-[#1b3560] text-slate-200 hover:text-white border border-[#23426e] font-semibold"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={actionInProgress['save-post']}
                  onClick={() => onSavePost('Published')}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold flex items-center gap-2 shadow-sm"
                >
                  <Save className="size-4" />
                  <span>{actionInProgress['save-post'] ? 'Publishing...' : 'Publish Live'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardBlogView;
