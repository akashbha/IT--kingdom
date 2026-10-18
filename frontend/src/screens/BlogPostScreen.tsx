import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPost, fetchPosts, fetchSettings, PostDetail, PostItem, SiteSettings } from '../lib/content';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';

interface BlogPostScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const BlogPostScreen: React.FC<BlogPostScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<PostItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setIsNotFound(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (!slug) {
      setIsNotFound(true);
      setIsLoading(false);
      return;
    }

    Promise.all([fetchPost(slug), fetchPosts(), fetchSettings()])
      .then(([postRes, allPosts, siteSettings]) => {
        if (!isMounted) return;

        if (postRes.found && postRes.post) {
          setPost(postRes.post);
          setSettings(siteSettings);

          // Find up to 3 related posts in the same category
          const related = (allPosts || [])
            .filter((p) => p.slug !== slug && (!postRes.post?.category || p.category === postRes.post.category))
            .slice(0, 3);
          setRelatedPosts(related);
        } else {
          setIsNotFound(true);
        }
      })
      .catch((err) => {
        console.error('Failed to load blog post:', err);
        if (isMounted) setIsNotFound(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-16 px-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Loading technical guide...</p>
      </div>
    );
  }

  // 404 Not Found State
  if (isNotFound || !post) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-20 px-4 text-center">
        <SEO
          title="Guide Not Found"
          description="The requested hardware diagnostic manual or guide does not exist or has been archived."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
          <span className="material-symbols-outlined text-[32px]">article</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mb-2 tracking-tight">
          Guide Not Found
        </h1>
        <p className="text-sm text-slate-600 max-w-md mb-6 leading-relaxed">
          The hardware troubleshooting manual or diagnostic guide you are looking for might have been moved, scheduled, or does not exist.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to All Diagnostic Guides</span>
        </Link>
      </div>
    );
  }

  const cleanPhone = settings?.whatsapp || '919620969619';
  const displayPhone = settings?.phone || '095352 44594';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.summary,
    image: post.image || undefined,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: {
      '@type': 'Organization',
      name: 'IT Kingdom Engineering Lab',
      url: 'https://itkingdom.in',
    },
    publisher: {
      '@type': 'Organization',
      name: 'IT Kingdom',
      logo: {
        '@type': 'ImageObject',
        url: 'https://itkingdom.in/icon.svg',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://itkingdom.in/blog/${post.slug}`,
    },
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title={post.title}
        description={post.summary}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        ogImage={post.image}
        publishedTime={post.date}
        modifiedTime={post.updated || post.date}
        schema={articleSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-blue-600 transition-colors">
            Blog &amp; Guides
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-xs">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {post.category && (
              <span className="bg-[#dce9ff] text-[#0059bb] text-xs font-bold px-3 py-1 rounded-full">
                {post.category}
              </span>
            )}
            <span className="text-xs text-slate-500 font-medium">
              Published: {post.date || 'Recent'}
            </span>
            {post.updated && (
              <span className="text-xs text-slate-400">
                · Updated: {post.updated}
              </span>
            )}
          </div>

          <h1 className="font-headline font-extrabold text-2xl sm:text-4xl text-[#0b1c30] tracking-tight leading-tight">
            {post.title}
          </h1>

          {post.summary && (
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
              {post.summary}
            </p>
          )}
        </header>

        {/* Cover Image */}
        {post.image && (
          <div className="w-full rounded-2xl overflow-hidden shadow-md bg-slate-100 max-h-[480px]">
            <img
              src={post.image}
              alt={post.title}
              loading="lazy"
              width={1200}
              height={630}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Main Body Content rendered strictly and safely via Markdown */}
        <article className="bg-white rounded-2xl p-6 sm:p-10 border border-[#e5eeff] shadow-sm">
          <SafeMarkdown content={post.body} />
        </article>

        {/* End of Post CTA: Book a repair / WhatsApp */}
        <div className="bg-gradient-to-tr from-[#213145] to-[#0f1d2d] rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[#ffdbd0] text-xs font-bold tracking-widest uppercase block">
              BENGALURU LAB EXPERTISE
            </span>
            <h3 className="font-headline font-bold text-xl sm:text-2xl text-white">
              Facing Hardware Issues With Your Device?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Get free bench diagnostics from our chip-level micro-soldering team or doorstep technician dispatch across Bengaluru.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => onOpenBooking(post.category || 'Hardware Diagnosis')}
              className="w-full sm:w-auto px-5 py-3 bg-[#cd4811] hover:bg-[#a73400] text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              <span>Book Lab Repair</span>
            </button>

            <a
              href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                `Hi IT Kingdom, I read your article "${post.title}" and have a query regarding repair for my device.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3 bg-[#25D366] hover:bg-[#1ebc59] text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                Related Diagnostic Guides
              </h3>
              <Link to="/blog" className="text-xs text-blue-600 font-bold hover:underline">
                View All Guides →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {relatedPosts.map((r) => (
                <Link
                  key={r.slug}
                  to={`/blog/${r.slug}`}
                  className="bg-white rounded-xl p-4 border border-[#e5eeff] hover:shadow-md transition-shadow group flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    {r.image && (
                      <div className="w-full h-32 rounded-lg bg-slate-100 overflow-hidden mb-2">
                        <img
                          src={r.image}
                          alt={r.title}
                          loading="lazy"
                          width={400}
                          height={220}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {r.category || 'Guide'}
                    </span>
                    <h4 className="font-semibold text-xs text-[#0b1c30] group-hover:text-blue-600 transition-colors line-clamp-2">
                      {r.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {r.summary}
                    </p>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-3 mt-2 border-t border-slate-100 flex items-center justify-between">
                    <span>{r.date}</span>
                    <span className="text-blue-600 font-bold group-hover:underline">Read →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
