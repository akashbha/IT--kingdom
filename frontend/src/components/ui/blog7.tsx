import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, User, Clock, BookOpen } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from './card';
import { Badge } from './badge';
import { Icon3D } from '../icons3d';
import { cn } from '../../lib/utils';

export interface Blog7Post {
  id?: string;
  slug: string;
  title: string;
  summary?: string;
  image?: string;
  category?: string;
  date?: string;
  readTime?: string;
  author?: string;
  cta?: string;
}

export interface Blog7Props {
  tagline?: string;
  heading?: string;
  description?: string;
  primaryAction?: {
    text: string;
    href?: string;
    onClick?: () => void;
  };
  posts?: Blog7Post[];
  maxPosts?: number;
  className?: string;
  emptyStateMessage?: string;
}

export const Blog7: React.FC<Blog7Props> = ({
  tagline = 'IT Kingdom Insights',
  heading = 'Technology, Tips & IT Solutions',
  description = 'Explore practical laptop maintenance advice, computer hardware guides, troubleshooting tips, technology updates, and business IT solutions from IT Kingdom.',
  primaryAction = {
    text: 'View All Articles',
    href: '/blog',
  },
  posts = [],
  maxPosts = 3,
  className,
  emptyStateMessage = 'New technical guides and troubleshooting tutorials are being prepared by our engineering bench.',
}) => {
  const visiblePosts = (posts || []).slice(0, maxPosts);

  return (
    <section className={cn('py-16 md:py-20 w-full', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-10 md:gap-12">
          {/* Header Section */}
          <header className="flex flex-col items-center text-center gap-3.5 max-w-3xl">
            {tagline && (
              <Badge variant="orange" size="sm" className="font-bold tracking-wider uppercase shadow-2xs">
                {tagline}
              </Badge>
            )}
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {heading}
            </h2>
            {description && (
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-2xl">
                {description}
              </p>
            )}
          </header>

          {/* Cards Grid */}
          {visiblePosts.length === 0 ? (
            /* Professional Empty State */
            <div className="w-full max-w-xl mx-auto p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-center flex flex-col items-center">
              <div className="size-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center mb-4 shadow-2xs">
                <BookOpen className="size-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                Technical Knowledge Base
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-5 leading-relaxed">
                {emptyStateMessage}
              </p>
              {primaryAction && primaryAction.href && (
                <Link
                  to={primaryAction.href}
                  onClick={primaryAction.onClick}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                >
                  <span>{primaryAction.text}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>
          ) : (
            <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => {
                const articleUrl = `/blog/${encodeURIComponent(post.slug)}`;
                const hasAuthor = Boolean(post.author && post.author.trim());

                return (
                  <Card
                    key={post.slug || post.id || post.title}
                    className="grid grid-rows-[auto_auto_1fr_auto] overflow-hidden pt-0 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111a2c] shadow-xs hover:shadow-xl hover:border-[#0059bb]/40 dark:hover:border-blue-500/40 transition-all duration-300 group hover:-translate-y-1 flex flex-col h-full"
                  >
                    {/* Edge-to-Edge 16:9 Cover Image */}
                    <Link
                      to={articleUrl}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="block aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 relative"
                    >
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                          onError={(e) => {
                            // Hide broken image link and show fallback
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#f8faff] to-[#eff4ff] dark:from-slate-900 dark:to-slate-800">
                          <Icon3D name="receipt" size={48} glow={false} interactive={false} alt={post.title} />
                          <span className="text-[11px] font-bold text-[#0059bb] dark:text-blue-400 mt-2">
                            Technical Guide
                          </span>
                        </div>
                      )}

                      {/* Category Badge */}
                      {post.category && (
                        <div className="absolute top-3 left-3 z-10">
                          <Badge
                            variant="surface"
                            size="sm"
                            className="font-bold shadow-xs backdrop-blur-md bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200"
                          >
                            {post.category}
                          </Badge>
                        </div>
                      )}
                    </Link>

                    {/* Card Header: Title & Meta Info */}
                    <CardHeader className="gap-2.5 p-5 pb-2">
                      <h3 className="text-base sm:text-lg font-bold leading-snug text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        <Link to={articleUrl} className="focus:outline-hidden hover:underline">
                          {post.title}
                        </Link>
                      </h3>

                      {/* Metadata: Author (if available) & Publication Date */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {hasAuthor && (
                          <>
                            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-semibold truncate max-w-[140px]">
                              <User className="size-3 text-[#0059bb] dark:text-blue-400 shrink-0" />
                              <span className="truncate">{post.author}</span>
                            </span>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              •
                            </span>
                          </>
                        )}

                        {post.date && (
                          <time className="flex items-center gap-1 tabular-nums">
                            <Calendar className="size-3" />
                            <span>{post.date}</span>
                          </time>
                        )}

                        {post.readTime && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              •
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="size-3" />
                              <span>{post.readTime}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </CardHeader>

                    {/* Card Content: Summary / Excerpt */}
                    <CardContent className="p-5 pt-0">
                      {post.summary ? (
                        <p className="line-clamp-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {post.summary}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                          Click to read this full technical troubleshooting guide.
                        </p>
                      )}
                    </CardContent>

                    {/* Card Footer: Read More Action Link */}
                    <CardFooter className="p-5 pt-0 mt-auto border-t border-slate-100 dark:border-slate-800/80 pt-3 flex items-center justify-between">
                      <Link
                        to={articleUrl}
                        className="group/cta inline-flex items-center gap-1.5 text-xs font-bold text-[#0059bb] dark:text-blue-400 hover:text-[#004493] dark:hover:text-blue-300 transition-colors cursor-pointer"
                      >
                        <span>{post.cta || 'Read article'}</span>
                        <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Primary Action Button (View All Articles) */}
          {visiblePosts.length > 0 && primaryAction && primaryAction.href && (
            <div className="pt-2">
              <Link
                to={primaryAction.href}
                onClick={primaryAction.onClick}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white text-sm font-bold shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span>{primaryAction.text}</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Blog7;
