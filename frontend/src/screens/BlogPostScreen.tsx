import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchPost, fetchPosts, fetchSettings, PostDetail, PostItem, SiteSettings } from '../lib/content';
import { BLOG_POSTS, BlogPost, PRODUCTS_DATA } from '../data/mockData';
import { api } from '../services/api';
import { SafeMarkdown } from '../components/SafeMarkdown';
import { SEO } from '../components/SEO';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ArticleCard } from '../components/common/ArticleCard';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { AdSenseUnit } from '../components/common/AdSenseUnit';
import { trackArticleConversionClick } from '../lib/analytics';
import {
  Clock,
  User,
  Calendar,
  Share2,
  BookOpen,
  ArrowRight,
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

    const localPost = BLOG_POSTS.find((p) => p.id === slug);

    Promise.all([fetchPost(slug), fetchPosts(), fetchSettings(), api.getBlogPosts()])
      .then(([postRes, sheetPosts, siteSettings, apiBlogPosts]) => {
        if (!isMounted) return;

        setSettings(siteSettings);

        // Priority 1: Check remote sheet post with body
        if (postRes.found && postRes.post) {
          setPost(postRes.post);
        }
        // Priority 2: Check backend Express API post
        else {
          const apiMatch = apiBlogPosts?.find((p) => p.id === slug || p.slug === slug);
          if (apiMatch) {
            setPost({
              title: apiMatch.title,
              slug: apiMatch.slug || apiMatch.id,
              category: apiMatch.category,
              summary: apiMatch.excerpt,
              image: apiMatch.image,
              date: apiMatch.date,
              body:
                apiMatch.body ||
                `## Key Insights\n\n${(apiMatch.content || []).join('\n\n')}\n\n### Practical Recommendations\n\n${(apiMatch.keyTakeaways || []).map((k) => `- ${k}`).join('\n')}`,
            });
          }
          // Priority 3: Fall back to enriched local BLOG_POSTS
          else if (localPost) {
            setPost({
              title: localPost.title,
              slug: localPost.id,
              category: localPost.category,
              summary: localPost.excerpt,
              image: localPost.image,
              date: localPost.date,
              body:
                localPost.body ||
                `## Key Insights\n\n${localPost.content.join('\n\n')}\n\n### Practical Recommendations\n\n${localPost.keyTakeaways.map((k) => `- ${k}`).join('\n')}`,
            });
          } else {
            setIsNotFound(true);
            return;
          }
        }

        // Determine related posts from all available posts
        const pool = (apiBlogPosts && apiBlogPosts.length > 0 ? apiBlogPosts : BLOG_POSTS).map((p) => ({
          title: p.title,
          slug: p.id,
          category: p.category,
          summary: p.excerpt,
          image: p.image,
          date: p.date,
        }));

        const related = pool
          .filter((p) => p.slug !== slug)
          .sort((a, b) => {
            const currentCat = postRes.post?.category || localPost?.category;
            const aMatch = a.category === currentCat ? 1 : 0;
            const bMatch = b.category === currentCat ? 1 : 0;
            return bMatch - aMatch;
          })
          .slice(0, 3);

        setRelatedPosts(related);
      })
      .catch((err) => {
        console.error('Failed to load blog post:', err);
        if (isMounted) {
          if (localPost) {
            setPost({
              title: localPost.title,
              slug: localPost.id,
              category: localPost.category,
              summary: localPost.excerpt,
              image: localPost.image,
              date: localPost.date,
              body:
                localPost.body ||
                `## Key Insights\n\n${localPost.content.join('\n\n')}\n\n### Practical Recommendations\n\n${localPost.keyTakeaways.map((k) => `- ${k}`).join('\n')}`,
            });
            const related = BLOG_POSTS.filter((p) => p.id !== slug)
              .slice(0, 3)
              .map((p) => ({
                title: p.title,
                slug: p.id,
                category: p.category,
                summary: p.excerpt,
                image: p.image,
                date: p.date,
              }));
            setRelatedPosts(related);
          } else {
            setIsNotFound(true);
          }
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Find local enriched post metadata if available
  const localEnrichment = useMemo(() => {
    return BLOG_POSTS.find((p) => p.id === slug);
  }, [slug]);

  // Extract Table of Contents from body markdown
  const tableOfContents = useMemo(() => {
    if (!post?.body) return [];
    const lines = post.body.split('\n');
    const headings: { id: string; text: string; level: number }[] = [];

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
        desc: 'Swift Grade-A OEM battery swaps with 1-year comprehensive replacement warranty in Bengaluru.',
        link: '/services/battery-replacement',
        btnText: 'Book Battery Swap',
      };
    }
    if (text.includes('screen') || text.includes('display') || text.includes('flicker')) {
      return {
        name: 'Laptop Screen Repair',
        slug: 'laptop-screen',
        cta: 'Have a flickering, cracked, or dim laptop display?',
        desc: 'Same-day OEM panel replacement with TrueTone color profiling and hinge torque calibration.',
        link: '/services/laptop-screen',
        btnText: 'Book Screen Repair',
      };
    }
    if (text.includes('overheat') || text.includes('thermal') || text.includes('fan')) {
      return {
        name: 'Thermal Servicing & Fan Cleaning',
        slug: 'thermal-servicing',
        cta: 'Laptop overheating or throttling under workload?',
        desc: 'Cleanroom ultrasonic dust removal, copper heatsink repasting with premium thermal pads, and fan servicing.',
        link: '/services/thermal-servicing',
        btnText: 'Book Thermal Service',
      };
    }
    if (text.includes('ssd') || text.includes('ram') || text.includes('upgrade')) {
      return {
        name: 'Genuine NVMe SSD & RAM Spares',
        slug: 'shop',
        cta: 'Need faster storage or memory expansion for your machine?',
        desc: 'Browse certified Crucial & Samsung NVMe SSDs and high-speed RAM kits with free migration support.',
        link: '/shop',
        btnText: 'Browse Hardware Upgrades',
      };
    }
    if (text.includes('cctv') || text.includes('camera') || text.includes('surveillance')) {
      return {
        name: 'Commercial CCTV & Surveillance',
        slug: 'cctv-surveillance',
        cta: 'Planning commercial surveillance for your office or warehouse?',
        desc: 'Free on-site blueprint survey, 4K IP PoE cameras, and Western Digital Purple NVR storage.',
        link: '/services/cctv-surveillance',
        btnText: 'Book CCTV Survey',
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
      };
    }
    if (text.includes('amc') || text.includes('downtime') || text.includes('maintenance')) {
      return {
        name: 'Corporate AMC Consultation',
        slug: 'corporate-b2b',
        cta: 'Looking to eliminate unexpected IT hardware downtime?',
        desc: 'Preventative quarterly maintenance, 2-hour doorstep SLAs, and standby laptop loaners across Bengaluru.',
        link: '/corporate-b2b',
        btnText: 'Request AMC Proposal',
      };
    }
    if (text.includes('backup') || text.includes('recovery')) {
      return {
        name: 'Data Recovery & Backup Systems',
        slug: 'data-recovery',
        cta: 'Need cleanroom data recovery or automated NAS backup?',
        desc: 'Class-100 cleanroom head swaps, NAND chip recovery, and automated Synology backup deployment.',
        link: '/services/data-recovery',
        btnText: 'Consult Data Engineers',
      };
    }
    return {
      name: 'Motherboard Chip-Level Repair',
      slug: 'motherboard-repair',
      cta: 'Need free bench diagnostics for your laptop or workstation?',
      desc: 'Infrared BGA rework, short circuit tracing, and micro-soldering with zero data compromise.',
      link: '/services/motherboard-repair',
      btnText: 'Book Free Diagnostics',
    };
  }, [post]);

  // Recommend 2 relevant products based on article topic
  const recommendedProducts = useMemo(() => {
    const text = `${post?.title || ''} ${post?.category || ''}`.toLowerCase();
    if (text.includes('screen') || text.includes('laptop') || text.includes('macbook')) {
      return PRODUCTS_DATA.filter((p) => p.category === 'Commercial Laptops').slice(0, 2);
    }
    if (text.includes('wifi') || text.includes('network') || text.includes('cctv')) {
      return PRODUCTS_DATA.filter((p) => p.category === 'Network Devices' || p.category === 'HD CCTV Cameras').slice(0, 2);
    }
    if (text.includes('ssd') || text.includes('drive') || text.includes('storage') || text.includes('data')) {
      return PRODUCTS_DATA.filter((p) => p.category === 'Storage & SSD Drives').slice(0, 2);
    }
    return PRODUCTS_DATA.slice(0, 2);
  }, [post]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-16 px-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500 font-medium">Loading technical guide...</p>
      </div>
    );
  }

  if (isNotFound || !post) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#f8f9ff] py-20 px-4 text-center">
        <SEO
          title="Guide Not Found | IT Kingdom"
          description="The requested hardware diagnostic manual or guide does not exist or has been archived."
          noIndex={true}
        />
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
          <BookOpen className="size-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mb-2 tracking-tight">
          Guide Not Found
        </h1>
        <p className="text-sm text-[#414754] max-w-md mb-6 leading-relaxed">
          The hardware troubleshooting manual or diagnostic guide you are looking for might have been moved or updated.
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

  const authorName = localEnrichment?.author || 'IT Kingdom Technical Team';
  const authorRole = localEnrichment?.authorRole || 'Hardware Diagnostics & Lab Staff';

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
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title={post.title}
        description={post.summary}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        ogImage={post.image}
        publishedTime={post.date}
        modifiedTime={post.updated || post.date}
        schema={[articleSchema, breadcrumbSchema]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#717786] font-medium">
          <Link to="/" className="hover:text-[#0059bb] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-[#0059bb] transition-colors">
            Diagnostic Guides
          </Link>
          <span>/</span>
          <span className="text-[#0b1c30] font-bold truncate max-w-xs">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {post.category && (
              <Badge variant="surface" size="sm" className="font-bold text-[10px]">
                {post.category}
              </Badge>
            )}
            <span className="text-xs text-[#717786] font-medium flex items-center gap-1">
              <Calendar className="size-3.5 text-[#0059bb]" />
              <span>Published: {post.date || 'Recent'}</span>
            </span>
            {localEnrichment?.readTime && (
              <span className="text-xs text-[#717786] font-medium flex items-center gap-1">
                <Clock className="size-3.5 text-[#0059bb]" />
                <span>{localEnrichment.readTime}</span>
              </span>
            )}
          </div>

          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-2xl sm:text-4xl text-[#0b1c30] tracking-tight leading-tight"
          >
            {post.title}
          </TextEffect>

          {post.summary && (
            <p className="text-sm sm:text-base text-[#414754] leading-relaxed font-normal">
              {post.summary}
            </p>
          )}

          {/* Genuine Author Attribution */}
          <div className="flex items-center gap-3 pt-3 border-t border-[#e5eeff]">
            <div className="w-10 h-10 rounded-full bg-[#d8e2ff] text-[#001a41] flex items-center justify-center font-bold text-xs shrink-0">
              ITK
            </div>
            <div>
              <div className="text-xs font-bold text-[#0b1c30] flex items-center gap-1.5">
                <span>{authorName}</span>
                <span className="text-[10px] text-[#0059bb] bg-[#eff4ff] px-2 py-0.5 rounded font-semibold border border-[#dce9ff]">
                  Bengaluru Diagnostic Bench
                </span>
              </div>
              <div className="text-[11px] text-[#414754]">{authorRole} · IT Kingdom Bengaluru</div>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {post.image && (
          <figure className="w-full rounded-3xl overflow-hidden shadow-md bg-slate-100 max-h-[460px] border border-[#e5eeff]">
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
            className="bg-[#eff4ff] rounded-2xl p-5 sm:p-6 border border-[#dce9ff] space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0059bb] uppercase tracking-wider">
              <List className="size-4" />
              <span>Table of Contents</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#0b1c30]">
              {tableOfContents.map((h, idx) => (
                <li key={idx} className={h.level === 3 ? 'pl-4' : ''}>
                  <a
                    href={`#${h.id}`}
                    className="hover:text-[#0059bb] hover:underline flex items-center gap-1.5 transition-colors"
                  >
                    <ChevronRight className="size-3 text-[#0059bb] shrink-0" />
                    <span>{h.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Main Body Content rendered via SafeMarkdown */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-[#e5eeff] shadow-xs max-w-prose mx-auto lg:max-w-none">
          <SafeMarkdown content={post.body} />
        </article>

        {/* Mid-Article Compliant AdSense Unit */}
        <AdSenseUnit
          format="rectangle"
          className="my-6"
        />

        {/* Practical Conclusion & Actionable Next Steps */}
        {localEnrichment?.keyTakeaways && localEnrichment.keyTakeaways.length > 0 && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <FileCheck className="size-4" />
              </div>
              <h2 className="font-headline font-bold text-base sm:text-lg text-[#0b1c30]">
                Diagnostic Takeaways &amp; Preventative Checklist
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {localEnrichment.keyTakeaways.map((takeaway, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-[#f8f9ff] rounded-2xl border border-[#e5eeff] text-xs text-[#414754] space-y-1"
                >
                  <div className="font-bold text-[#0059bb]">Step {idx + 1}</div>
                  <p className="leading-relaxed">{takeaway}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contextual Related Service / Product Connection Card */}
        <section aria-label="Recommended Service Connection" className="bg-gradient-to-r from-[#213145] via-[#162744] to-[#0a2540] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#314865] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <Badge variant="orange" size="sm" className="font-bold">
              BENGALURU LAB SERVICE CONNECTION
            </Badge>
            <h3 className="font-headline font-bold text-lg sm:text-xl text-white">
              {contextualService.cta}
            </h3>
            <p className="text-xs sm:text-sm text-[#c1c6d7] max-w-lg font-normal">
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
          <section aria-label="Related Hardware Components" className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[#0059bb] text-[10px] font-bold uppercase tracking-wider block">
                  GENUINE OEM HARDWARE &amp; SPARES
                </span>
                <h3 className="font-headline font-bold text-base sm:text-lg text-[#0b1c30]">
                  Hardware Mentioned &amp; Compatible Upgrades
                </h3>
              </div>
              <Link to="/shop" className="text-xs text-[#0059bb] font-bold hover:underline">
                View All Hardware →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {recommendedProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-[#f8f9ff] border border-[#e5eeff] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-[#0059bb]/30 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-[#49607e] uppercase bg-white px-2 py-0.5 rounded border border-[#e5eeff]">
                      {prod.brand}
                    </span>
                    <h4 className="font-headline font-bold text-xs sm:text-sm text-[#0b1c30] mt-1.5 truncate">
                      {prod.name}
                    </h4>
                    <div className="font-headline font-bold text-sm text-[#0059bb] mt-0.5">
                      ₹{prod.price.toLocaleString('en-IN')} <span className="text-[10px] font-normal text-[#717786]">(+18% GST Credit)</span>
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

        {/* Bottom Compliant AdSense Unit */}
        <AdSenseUnit
          format="horizontal"
          className="my-6"
        />

        {/* Related Articles Section */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[#e5eeff]">
            <div className="flex items-center justify-between">
              <h2 className="font-headline font-bold text-lg text-[#0b1c30]">
                Related Diagnostic &amp; Maintenance Guides
              </h2>
              <Link to="/blog" className="text-xs text-[#0059bb] font-bold hover:underline">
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
