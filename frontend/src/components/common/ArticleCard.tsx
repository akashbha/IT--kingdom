import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/badge';
import { Icon } from '../ui/Icon';
import { Icon3D } from '../icons3d';
import { cn } from '../../lib/utils';
import { Clock, User, ArrowRight } from 'lucide-react';

export interface ArticleCardProps {
  post: {
    slug: string;
    title: string;
    category?: string;
    summary?: string;
    image?: string;
    date?: string;
    readTime?: string;
    author?: string;
  };
  className?: string;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ post, className }) => {
  return (
    <article
      className={cn(
        'bg-white dark:bg-[#111a2c] rounded-2xl overflow-hidden shadow-xs border border-slate-200 dark:border-slate-800 hover:border-[#0059bb]/40 dark:hover:border-blue-500/40 hover:shadow-[0_16px_32px_-12px_rgba(0,89,187,0.12)] dark:hover:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.5)] hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between group h-full',
        className
      )}
    >
      <div>
        {/* Thumbnail */}
        <Link
          to={`/blog/${post.slug}`}
          className="block w-full h-48 bg-slate-100 dark:bg-slate-900 overflow-hidden relative"
        >
          {post.image ? (
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover transform-gpu group-hover:scale-[1.035] transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#f8faff] to-[#eff4ff] dark:from-slate-900 dark:to-slate-800">
              <Icon3D name="receipt" size={54} glow={true} interactive={true} alt={post.title} />
              <span className="text-[11px] font-bold text-[#0059bb] dark:text-blue-400 mt-2">Technical Guide</span>
            </div>
          )}
          {post.category && (
            <div className="absolute top-3 left-3">
              <Badge variant="surface" size="sm" className="font-bold shadow-xs">
                {post.category}
              </Badge>
            </div>
          )}
        </Link>

        {/* Content */}
        <div className="p-5">
          {/* Metadata */}
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px] font-medium mb-2.5 transition-colors duration-200 group-hover:text-slate-700 dark:group-hover:text-slate-300">
            {post.date && <span>{post.date}</span>}
            {post.readTime && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  <span>{post.readTime}</span>
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-2">
            <Link to={`/blog/${post.slug}`} className="hover:underline focus:outline-hidden">
              {post.title}
            </Link>
          </h3>

          {/* Summary */}
          {post.summary && (
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed font-normal">
              {post.summary}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 pt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 mt-2">
        <div className="flex items-center gap-1.5 truncate max-w-[160px]">
          <User className="size-3.5 text-[#0059bb] dark:text-blue-400 shrink-0" />
          <span className="truncate">{post.author || 'Senior Hardware Tech'}</span>
        </div>
        <Link
          to={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors py-1 px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span>Read Guide</span>
          <ArrowRight className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
};
