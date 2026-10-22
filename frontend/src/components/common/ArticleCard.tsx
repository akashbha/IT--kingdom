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
        'bg-white rounded-2xl overflow-hidden shadow-xs border border-[#e5eeff] hover:border-[#0059bb]/40 hover:shadow-[0_16px_32px_-12px_rgba(0,89,187,0.12)] hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between group h-full',
        className
      )}
    >
      <div>
        {/* Thumbnail */}
        <Link
          to={`/blog/${post.slug}`}
          className="block w-full h-48 bg-[#eff4ff] overflow-hidden relative"
        >
          {post.image ? (
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover transform-gpu group-hover:scale-[1.035] transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#f8faff] to-[#eff4ff]">
              <Icon3D name="receipt" size={54} glow={true} interactive={true} alt={post.title} />
              <span className="text-[11px] font-bold text-[#0059bb] mt-2">Technical Guide</span>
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
          <div className="flex items-center gap-2 text-[#717786] text-[11px] font-medium mb-2.5 transition-colors duration-200 group-hover:text-[#49607e]">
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
          <h3 className="font-headline font-bold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors line-clamp-2 leading-snug mb-2">
            <Link to={`/blog/${post.slug}`} className="hover:underline focus:outline-hidden">
              {post.title}
            </Link>
          </h3>

          {/* Summary */}
          {post.summary && (
            <p className="text-xs text-[#414754] line-clamp-2 leading-relaxed font-normal">
              {post.summary}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 pt-3 flex items-center justify-between text-xs text-[#717786] border-t border-[#f0f4fa] mt-2">
        <div className="flex items-center gap-1.5 truncate max-w-[160px]">
          <User className="size-3.5 text-[#0059bb] shrink-0" />
          <span className="truncate">{post.author || 'Senior Hardware Tech'}</span>
        </div>
        <Link
          to={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0059bb] hover:text-[#004493] transition-colors py-1 px-2 rounded hover:bg-[#eff4ff]"
        >
          <span>Read Guide</span>
          <ArrowRight className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
};
