import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Monitor,
  Calendar,
  User,
  Clock,
  ArrowRight,
  BookOpen,
  Download,
  Save,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { SafeMarkdown } from '../SafeMarkdown';

interface BlogPostPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    title: string;
    slug: string;
    category: string;
    summary: string;
    image: string;
    body: string;
    status: string;
    date: string;
    author?: string;
  };
  onSaveAsDraft?: () => void;
  onPublishLive?: () => void;
  onDownloadPdf?: () => void;
  isSaving?: boolean;
}

export const BlogPostPreviewModal: React.FC<BlogPostPreviewModalProps> = ({
  isOpen,
  onClose,
  post,
  onSaveAsDraft,
  onPublishLive,
  onDownloadPdf,
  isSaving = false,
}) => {
  const [deviceView, setDeviceView] = useState<'desktop' | 'mobile'>('desktop');

  if (!isOpen) return null;

  const authorName = post.author || 'IT Kingdom Technical Team';
  const readTime = Math.max(1, Math.ceil((post.body || '').split(/\s+/).length / 200)) + ' min read';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[94vh] animate-in zoom-in-95">
        {/* Modal Top Bar */}
        <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b111e] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <BookOpen className="size-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900 dark:text-slate-100">Article Preview</span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                    post.status.toLowerCase() === 'published'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {post.status || 'Draft'} Mode
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">/blog/{post.slug || 'untitled-slug'}</p>
            </div>
          </div>

          {/* Device Frame Switcher */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-xs">
            <button
              type="button"
              onClick={() => setDeviceView('desktop')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                deviceView === 'desktop'
                  ? 'bg-[#0059bb] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Monitor className="size-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceView('mobile')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                deviceView === 'mobile'
                  ? 'bg-[#0059bb] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Smartphone className="size-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          {/* Quick Actions & Close */}
          <div className="flex items-center gap-2">
            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                <span>Export PDF</span>
              </button>
            )}

            {onSaveAsDraft && (
              <button
                type="button"
                disabled={isSaving}
                onClick={onSaveAsDraft}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Save Draft
              </button>
            )}

            {onPublishLive && (
              <button
                type="button"
                disabled={isSaving}
                onClick={onPublishLive}
                className="px-3.5 py-1.5 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <CheckCircle2 className="size-3.5" />
                <span>Publish Live</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Preview Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto bg-slate-100/70 dark:bg-[#080d17] p-4 sm:p-6 flex justify-center">
          <div
            className={`bg-white dark:bg-[#111a2c] text-slate-900 dark:text-slate-100 transition-all duration-300 rounded-2xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col ${
              deviceView === 'desktop'
                ? 'w-full max-w-4xl min-h-full'
                : 'w-[375px] min-h-[667px] my-auto'
            }`}
          >
            {/* Simulation Header */}
            <div className="bg-[#0b1c30] dark:bg-[#070b13] text-white px-5 py-3 flex items-center justify-between text-xs border-b border-slate-800">
              <span className="font-extrabold tracking-tight">IT KINGDOM BENGALURU</span>
              <span className="text-slate-400 text-[11px]">itkingdom.in/blog</span>
            </div>

            {/* Article Container */}
            <div className="p-6 sm:p-10 space-y-6 flex-1">
              {/* Meta breadcrumbs */}
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="font-semibold">Home</span>
                <span>/</span>
                <span className="font-semibold">Blog &amp; Knowledge Base</span>
                <span>/</span>
                <span className="text-[#0059bb] dark:text-blue-400 font-bold">{post.category || 'Diagnostics'}</span>
              </div>

              {/* Title & Excerpt */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-300 font-bold text-xs">
                    {post.category || 'Diagnostics'}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="size-3.5" />
                    <span>{readTime}</span>
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="size-3.5" />
                    <span>{post.date || new Date().toISOString().slice(0, 10)}</span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight tracking-tight">
                  {post.title || 'Untitled Article'}
                </h1>

                {post.summary && (
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {post.summary}
                  </p>
                )}

                {/* Author Card */}
                <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="size-10 rounded-full bg-[#0059bb] text-white font-bold text-xs flex items-center justify-center">
                    ITK
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{authorName}</span>
                      <span className="text-[10px] bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold border border-blue-200 dark:border-blue-800">
                        Bengaluru Hub
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Hardware &amp; Diagnostic Specialist</div>
                  </div>
                </div>
              </div>

              {/* Cover Image */}
              {post.image && (
                <div className="w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 max-h-[420px] border border-slate-200 dark:border-slate-800 shadow-xs">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Main Content Body */}
              <article className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs">
                {post.body ? (
                  <SafeMarkdown content={post.body} />
                ) : (
                  <p className="text-slate-400 italic text-sm">No article content written yet.</p>
                )}
              </article>

              {/* Related Service CTA Mock */}
              <div className="bg-gradient-to-r from-[#213145] to-[#0a2540] text-white rounded-2xl p-6 shadow-md border border-[#314865] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                    Need Hardware Assistance?
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">
                    Book an On-Site Diagnostic Visit in Bengaluru
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Doorstep pickup, genuine replacement spares, and transparent repair pricing.
                  </p>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white font-bold text-xs shrink-0 cursor-pointer"
                >
                  Book Repair Service
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
