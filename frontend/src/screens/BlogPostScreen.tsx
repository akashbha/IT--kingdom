import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPost, fetchPosts, fetchSettings, fetchProducts, PostDetail, PostItem, SiteSettings } from '../lib/content';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ArticleCard } from '../components/common/ArticleCard';
import { Icon3D } from '../components/icons3d';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { trackArticleConversionClick } from '../lib/analytics';
import {
  Clock,
  User,
  Calendar,
  Share2,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  List,
  Wrench,
  ShieldCheck,
  ChevronRight,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';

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
      .then(([postRes, sheetPosts, siteSettings]) => {
        if (!isMounted) return;

        setSettings(siteSettings);

        if (postRes.found && postRes.post) {
          setPost(postRes.post);
        } else {
          setIsNotFound(true);
          return;
        }

        const related = (sheetPosts || [])
          .filter((p) => p.slug !== slug)
          .sort((a, b) => {
            const currentCat = postRes.post?.category;
            const aMatch = a.category === currentCat ? 1 : 0;
            const bMatch = b.category === currentCat ? 1 : 0;
            return bMatch - aMatch;
          })
          .slice(0, 3);

        setRelatedPosts(related);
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

  // Local enriched metadata if available
  const localEnrichment = null;

  // Extract Table of Contents from body markdown or html
  const tableOfContents = useMemo(() => {
    if (!post?.body) return [];
    const headings: { id: string; text: string; level: number }[] = [];

    // Check if body contains HTML tags
    if (/<[a-z][\s\S]*>/i.test(post.body)) {
      const regex = /<h([23])(?:\s+id=["']([^"']+)["'])?[^>]*>(.*?)<\/h\1>/gi;
      let match;
      while ((match = regex.exec(post.body)) !== null) {
        const level = parseInt(match[1], 10);
        const text = match[3].replace(/<[^>]+>/g, '').trim();
        const id = match[2] || text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
        if (text) {
          headings.push({ id, text, level });
        }
      }
      if (headings.length > 0) return headings;
    }

    // Otherwise Markdown lines
    const lines = post.body.split('\n');
    lines.forEach((line) => {
      const match = line.match(/^(#{2,3})\s+(.*)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = text
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');
        headings.push({ id, text, level });
      }
    });

    return headings;
  }, [post?.body]);

  // Determine contextual related service or hardware connection
  const contextualService = useMemo(() => {
    const text = `${post?.title || ''} ${post?.category || ''}`.toLowerCase();

    if (text.includes('battery')) {
      return {
        name: 'Battery & Power Replacement',
        slug: 'battery-replacement',
        cta: 'Experiencing rapid battery drainage or trackpad lifting?',
        desc: 'Battery replacements with itemized billing and diagnostic testing in Bengaluru.',
        link: '/services/battery-replacement',
        btnText: 'Book Battery Swap',
        icon: 'battery',
      };
    }
    if (text.includes('screen') || text.includes('display') || text.includes('flicker')) {
      return {
        name: 'Laptop Screen Repair',
        slug: 'laptop-screen',
        cta: 'Have a flickering, cracked, or dim laptop display?',
        desc: 'Display panel replacements with proper color calibration and hinge inspection.',
        link: '/services/laptop-screen',
        btnText: 'Book Screen Repair',
        icon: 'laptop',
      };
    }
    if (text.includes('overheat') || text.includes('thermal') || text.includes('fan')) {
      return {
        name: 'Thermal Servicing & Fan Cleaning',
        slug: 'thermal-servicing',
        cta: 'Laptop overheating or throttling under workload?',
        desc: 'Internal dust removal, copper heatsink repasting with thermal pads, and fan servicing.',
        link: '/services/thermal-servicing',
        btnText: 'Book Thermal Service',
        icon: 'fan',
      };
    }
    if (text.includes('ssd') || text.includes('ram') || text.includes('upgrade')) {
      return {
        name: 'Storage & RAM Components',
        slug: 'shop',
        cta: 'Need faster storage or memory expansion for your machine?',
        desc: 'High-speed NVMe SSDs and RAM expansion modules with installation assistance.',
        link: '/shop',
        btnText: 'Browse Hardware Upgrades',
        icon: 'ssd',
      };
    }
    if (text.includes('cctv') || text.includes('camera') || text.includes('surveillance')) {
      return {
        name: 'Commercial CCTV & Surveillance',
        slug: 'cctv-surveillance',
        cta: 'Planning commercial surveillance for your office or warehouse?',
        desc: 'On-site blueprint survey, 4K IP PoE cameras, and Western Digital Purple NVR storage.',
        link: '/services/cctv-surveillance',
        btnText: 'Book CCTV Survey',
        icon: 'cctv',
      };
    }
    if (text.includes('wifi') || text.includes('network') || text.includes('cabling')) {
      return {
        name: 'Enterprise Network & Wi-Fi Cabling',
        slug: 'network-cabling',
        cta: 'Struggling with office Wi-Fi dead zones or slow file transfers?',
        desc: 'Structured Cat6 gigabit trunking, Ubiquiti UniFi 6 access points, and seamless roaming deployment.',
        link: '/services/network-cabling',
        btnText: 'Plan Network Cabling',
        icon: 'router',
      };
    }
    if (text.includes('amc') || text.includes('downtime') || text.includes('maintenance')) {
      return {
        name: 'Corporate IT Maintenance Consultation',
        slug: 'corporate-b2b',
        cta: 'Looking to eliminate unexpected IT hardware downtime?',
        desc: 'Preventative quarterly servicing, on-site technician visits, and standby machines in Bengaluru.',
        link: '/corporate-b2b',
        btnText: 'Request Support Proposal',
        icon: 'amc',
      };
    }
    if (text.includes('backup') || text.includes('recovery')) {
      return {
        name: 'Storage & Drive Inspection',
        slug: 'laptop-repair',
        cta: 'Need storage inspection or hardware diagnostics?',
        desc: 'Drive inspection and storage diagnostic services for laptops and workstations in Bengaluru.',
        link: '/services/laptop-repair',
        btnText: 'Book Diagnostic Visit',
      };
    }
    return {
      name: 'Laptop & Computer Hardware Repair',
      slug: 'laptop-repair',
      cta: 'Need hardware bench diagnostics for your laptop or workstation?',
      desc: 'Screen, keyboard, battery, charging and hardware diagnostics with clear estimates.',
      link: '/services/laptop-repair',
      btnText: 'Book Diagnostic Visit',
    };
  }, [post]);

  const [liveProducts, setLiveProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        if (data && Array.isArray(data)) setLiveProducts(data);
      })
      .catch(() => {});
  }, []);

  // Recommend 2 relevant products based on article topic
  const recommendedProducts = useMemo(() => {
    const text = `${post?.title || ''} ${post?.category || ''}`.toLowerCase();
    if (text.includes('screen') || text.includes('laptop')) {
      return liveProducts.filter((p) => p.category === 'Commercial Laptops').slice(0, 2);
    }
    if (text.includes('wifi') || text.includes('network') || text.includes('cctv')) {
      return liveProducts.filter((p) => p.category === 'Network Devices' || p.category === 'HD CCTV Cameras').slice(0, 2);
    }
    if (text.includes('ssd') || text.includes('drive') || text.includes('storage') || text.includes('data')) {
      return liveProducts.filter((p) => p.category === 'Storage & SSD Drives').slice(0, 2);
    }
    return liveProducts.slice(0, 2);
  }, [post, liveProducts]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 py-16 px-4 transition-colors duration-200">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] dark:border-t-blue-500 rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading technical guide...</p>
      </div>
    );
  }

  if (isNotFound || !post) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 py-20 px-4 text-center transition-colors duration-200">
        <SEO
          title="Guide Not Found | IT Kingdom"
          description="The requested hardware diagnostic manual or guide does not exist or has been archived."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-4 border border-amber-200 dark:border-amber-900/50">
          <BookOpen className="size-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-2 tracking-tight">
          Guide Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
          The hardware troubleshooting manual or diagnostic guide you are looking for might have been moved or updated.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back to All Diagnostic Guides</span>
        </Link>
      </div>
    );
  }

  const authorName = (post as any)?.author || 'IT Kingdom Technical Team';
  const authorRole = (post as any)?.authorRole || 'Hardware Support Staff';

  // Article and Breadcrumb Schema Markup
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
      name: 'IT Kingdom Bengaluru',
      department: authorName,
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

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://itkingdom.in/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog & Guides',
        item: 'https://itkingdom.in/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `https://itkingdom.in/blog/${post.slug}`,
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title={post.seoTitle ? post.seoTitle : `${post.title} | IT Kingdom Bengaluru`}
        description={post.metaDescription || post.summary}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        ogImage={post.socialImage || post.image}
        publishedTime={post.date}
        modifiedTime={post.updated || post.date}
        schema={[articleSchema, breadcrumbSchema]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Diagnostic Guides
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100 font-bold truncate max-w-xs">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {post.category && (
              <Badge variant="surface" size="sm" className="font-bold text-[10px]">
                {post.category}
              </Badge>
            )}
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
              <Calendar className="size-3.5 text-[#0059bb] dark:text-blue-400" />
              <span>Published: {post.date || 'Recent'}</span>
            </span>
            {localEnrichment?.readTime && (
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                <Clock className="size-3.5 text-[#0059bb] dark:text-blue-400" />
                <span>{localEnrichment.readTime}</span>
              </span>
            )}
          </div>

          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight"
          >
            {post.title}
          </TextEffect>

          {post.summary && (
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
              {post.summary}
            </p>
          )}

          {/* Author Attribution */}
          <div className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-slate-800 text-[#0059bb] dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200 dark:border-slate-700">
              ITK
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <span>{authorName}</span>
                <span className="text-[10px] text-[#0059bb] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded font-semibold border border-blue-200 dark:border-blue-900/50">
                  Bengaluru Diagnostic Bench
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{authorRole} · IT Kingdom Bengaluru</div>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {post.image && (
          <figure className="w-full rounded-3xl overflow-hidden shadow-md bg-slate-100 dark:bg-slate-800 max-h-[460px] border border-slate-200 dark:border-slate-800">
            <img
              src={post.image}
              alt={post.title}
              loading="lazy"
              width={1200}
              height={630}
              className="w-full h-full object-cover"
            />
            <figcaption className="sr-only">{post.title}</figcaption>
          </figure>
        )}

        {/* Table of Contents */}
        {tableOfContents.length > 1 && (
          <nav
            aria-label="Table of contents"
            className="bg-blue-50/70 dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-blue-100 dark:border-slate-800 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] dark:text-blue-400 uppercase tracking-wider">
              <List className="size-4" />
              <span>Table of Contents</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-900 dark:text-slate-200">
              {tableOfContents.map((h, idx) => (
                <li key={idx} className={h.level === 3 ? 'pl-4' : ''}>
                  <a
                    href={`#${h.id}`}
                    className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline flex items-center gap-1.5 transition-colors"
                  >
                    <ChevronRight className="size-3 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{h.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Main Body Content rendered via SafeMarkdown */}
        <article className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-slate-800 shadow-xs max-w-prose mx-auto lg:max-w-none text-slate-800 dark:text-slate-200">
          <SafeMarkdown content={post.body} />
        </article>

        {/* Practical Conclusion & Actionable Next Steps */}
        {localEnrichment?.keyTakeaways && localEnrichment.keyTakeaways.length > 0 && (
          <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
                <FileCheck className="size-4" />
              </div>
              <h2 className="font-headline font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                Diagnostic Takeaways &amp; Preventative Checklist
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {localEnrichment.keyTakeaways.map((takeaway, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 space-y-1"
                >
                  <div className="font-bold text-[#0059bb] dark:text-blue-400">Step {idx + 1}</div>
                  <p className="leading-relaxed">{takeaway}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Related Service / Product Connection Card */}
        <section aria-label="Recommended Service Connection" className="bg-gradient-to-r from-slate-900 via-slate-850 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <Badge variant="orange" size="sm" className="font-bold">
              BENGALURU IT SERVICE CONNECTION
            </Badge>
            <h3 className="font-headline font-bold text-lg sm:text-xl text-white">
              {contextualService.cta}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg font-normal">
              {contextualService.desc}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <Button
              variant="orange"
              size="default"
              onClick={() => {
                trackArticleConversionClick(post.slug, 'service', contextualService.name);
                onOpenBooking(contextualService.name);
              }}
              className="w-full sm:w-auto font-bold text-xs shadow-md"
            >
              {contextualService.btnText}
            </Button>
            <Link
              to={contextualService.link}
              onClick={() => trackArticleConversionClick(post.slug, 'service', contextualService.name)}
              className="w-full sm:w-auto px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl border border-white/20 transition-colors text-center"
            >
              View Specifications →
            </Link>
          </div>
        </section>

        {/* Contextual Hardware Recommendations from Catalog */}
        {recommendedProducts.length > 0 && (
          <section aria-label="Related Hardware Components" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[#0059bb] dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider block">
                  HARDWARE COMPONENTS &amp; SPARES
                </span>
                <h3 className="font-headline font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                  Hardware Mentioned &amp; Compatible Upgrades
                </h3>
              </div>
              <Link to="/shop" className="text-xs text-[#0059bb] dark:text-blue-400 font-bold hover:underline">
                View All Hardware →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {recommendedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-blue-500/30 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase bg-white dark:bg-slate-700 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600">
                      {prod.brand}
                    </span>
                    <h4 className="font-headline font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 mt-1.5 truncate">
                      {prod.name}
                    </h4>
                    <div className="font-headline font-bold text-sm text-[#0059bb] dark:text-blue-400 mt-0.5">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <Link
                    to="/shop"
                    onClick={() => trackArticleConversionClick(post.slug, 'hardware', prod.name)}
                    className="shrink-0 bg-[#0059bb] hover:bg-[#004797] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-xs"
                  >
                    View in Shop
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Articles Section */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                Related Diagnostic &amp; Maintenance Guides
              </h2>
              <Link to="/blog" className="text-xs text-[#0059bb] dark:text-blue-400 font-bold hover:underline">
                View All Guides →
              </Link>
            </div>

            <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((p) => (
                <ArticleCard
                  key={p.slug}
                  post={{
                    slug: p.slug,
                    title: p.title,
                    category: p.category,
                    summary: p.summary,
                    image: p.image,
                    date: p.date,
                    readTime: '6 Min Read',
                    author: 'IT Kingdom Technical Team',
                  }}
                />
              ))}
            </AnimatedGroup>
          </section>
        )}

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
