import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts, PostItem } from '../lib/content';
import { SEO } from '../components/SEO';
import { TextEffect } from '../components/ui/text-effect';
import { AnimatedGroup } from '../components/ui/animated-group';
import { ArticleCard } from '../components/common/ArticleCard';
import { SectionHeading } from '../components/common/SectionHeading';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { SearchInput } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  HelpCircle,
  Wrench,
  ShieldCheck,
  Clock,
  Receipt,
  BookOpen,
  ArrowRight,
  Sparkles,
  Calendar,
  User,
} from 'lucide-react';

export interface ExtendedPostItem extends PostItem {
  author?: string;
  readTime?: string;
}

interface BlogScreenProps {
  onOpenBooking: () => void;
}

export const BlogScreen: React.FC<BlogScreenProps> = ({ onOpenBooking }) => {
  const [posts, setPosts] = useState<ExtendedPostItem[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchPosts()
      .then((items) => {
        if (!isMounted) return;
        setPosts(
          (items || []).map((p: any) => ({
            ...p,
            author: p.author || 'IT Kingdom Technical Team',
            readTime: p.readTime || '5 min read',
          }))
        );
      })
      .catch((err) => {
        console.warn('Failed to load posts:', err);
        if (!isMounted) return;
        setPosts([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
        if (typeof window !== 'undefined') {
          (window as any).__PRERENDER_READY__ = true;
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const rawCategories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ['All', ...rawCategories];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchesTag = selectedTag === 'All' || p.category === selectedTag;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return matchesTag && matchesSearch;
    });
  }, [posts, selectedTag, search]);

  const featuredPost = useMemo(() => {
    return posts.length > 0 ? posts[0] : null;
  }, [posts]);

  const remainingPosts = useMemo(() => {
    if (selectedTag !== 'All' || search.trim() !== '') {
      return filteredPosts;
    }
    return filteredPosts.slice(1);
  }, [filteredPosts, selectedTag, search]);

  // Structured Data Schemas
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
        name: 'Technical Blog & Diagnostic Guides',
        item: 'https://itkingdom.in/blog',
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'IT Kingdom Technical Guides & Hardware Diagnostic Manuals',
    description:
      'Original technical articles on laptop overheating, battery safety, SSD/RAM upgrades, CCTV deployments, and enterprise Wi-Fi troubleshooting in Bengaluru.',
    url: 'https://itkingdom.in/blog',
    hasPart: posts.map((p) => ({
      '@type': 'Article',
      headline: p.title,
      url: `https://itkingdom.in/blog/${p.slug}`,
      datePublished: p.date,
    })),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Can a liquid-damaged laptop motherboard be fixed without whole-board replacement?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Many laptop service inquiries involve motherboard-level faults rather than complete unit failure. Component-level diagnostics, ultrasonic cleaning, and replacing damaged power rail capacitors or chips can often resolve the fault without replacing the entire board.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does IT Kingdom protect customer confidential data during laptop repairs?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'We operate strict Non-Disclosure Protocols. Hard drives and NVMe storage units are physically disconnected or air-gapped during screen, battery, hinge, and logic board rework to ensure zero data browsing.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the turnaround time for screen and battery replacements?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard laptop screen and battery replacements depend on part availability for your specific laptop model. Our technical team diagnoses the machine and provides an accurate timeline upon inspection.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do you provide official GST tax invoices for hardware repairs and purchases?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. All product sales and commercial IT services include official GST invoices with HSN/SAC codes for complete 18% input tax credit reimbursement.',
        },
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 transition-colors duration-200">
      <SEO
        title="IT Guides & Tech Troubleshooting | IT Kingdom Bengaluru"
        description="Practical guides, computer troubleshooting advice, and hardware maintenance tips for laptop owners and office IT teams in Bengaluru."
        canonicalPath="/blog"
        schema={[breadcrumbSchema, collectionSchema, faqSchema]}
        manualPrerenderReady={true}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-slate-100 font-bold">Diagnostic Guides &amp; Blog</span>
        </nav>

        {/* Editorial Header */}
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 text-xs font-bold border border-orange-200 dark:border-orange-900/50">
            <Sparkles className="size-3.5" />
            <span>HARDWARE BENCH INSIGHTS</span>
          </div>
          <TextEffect
            as="h1"
            preset="blur"
            per="word"
            className="font-headline font-extrabold text-3xl md:text-5xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight"
          >
            IT Guides &amp; Hardware Troubleshooting
          </TextEffect>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal pt-1">
            Practical diagnostics, component-level failure analysis, enterprise networking blueprints, and safe hardware maintenance guides authored by the IT Kingdom Technical Team in Bengaluru.
          </p>
        </div>

        {/* Featured Guide Spotlight (Shown on default "All" view without search query) */}
        {!isLoading && featuredPost && selectedTag === 'All' && !search.trim() && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              <div className="lg:col-span-7 relative h-64 sm:h-80 lg:h-auto overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover"
                  loading="eager"
                  width={800}
                  height={500}
                />
                <div className="absolute top-4 left-4">
                  <Badge variant="orange" size="sm" className="font-bold shadow-xs">
                    FEATURED BENCH MANUAL
                  </Badge>
                </div>
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{featuredPost.category}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3 text-blue-600 dark:text-blue-400" />
                      <span>{featuredPost.readTime || '6 Min Read'}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3 text-blue-600 dark:text-blue-400" />
                      <span>{featuredPost.date}</span>
                    </span>
                  </div>
                  <h2 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-slate-100 leading-snug">
                    <Link
                      to={`/blog/${featuredPost.slug}`}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {featuredPost.title}
                    </Link>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {featuredPost.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="block font-medium text-slate-900 dark:text-slate-100">{featuredPost.author}</span>
                    <span className="text-[11px]">Technical Staff</span>
                  </div>
                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center gap-1.5 bg-[#0059bb] hover:bg-[#004797] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs"
                  >
                    <span>Read Complete Guide</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {categories.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
                  selectedTag === tag
                    ? 'bg-[#0059bb] text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tag}</span>
              </button>
            ))}
          </div>

          <div className="w-full sm:w-80 shrink-0">
            <SearchInput
              placeholder="Search diagnostic guides..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
            />
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>
            Showing <strong>{filteredPosts.length}</strong> technical publication
            {filteredPosts.length === 1 ? '' : 's'}
            {selectedTag !== 'All' ? ` in ${selectedTag}` : ''}
          </span>
          {(search || selectedTag !== 'All') && (
            <button
              onClick={() => {
                setSelectedTag('All');
                setSearch('');
              }}
              className="text-[#0059bb] dark:text-blue-400 hover:underline font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500 font-medium">Loading published diagnostic guides...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 text-slate-500 max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
              <BookOpen className="size-6" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {search ? `No diagnostic guides found matching "${search}".` : 'Articles Coming Soon'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {search
                ? 'Try searching with different keywords like "battery", "overheating", "SSD", or "cabling".'
                : 'Our technical team is preparing comprehensive laptop troubleshooting guides and hardware maintenance articles. Check back soon.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedTag('All');
                setSearch('');
              }}
              className="mt-2"
            >
              View All Guides
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <AnimatedGroup preset="blur-slide" stagger={0.06} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {remainingPosts.map((post) => (
                <ArticleCard
                  key={post.slug}
                  post={{
                    slug: post.slug,
                    title: post.title,
                    category: post.category,
                    summary: post.summary,
                    image: post.image,
                    date: post.date,
                    readTime: post.readTime || '6 Min Read',
                    author: post.author || 'IT Kingdom Technical Team',
                  }}
                />
              ))}
            </AnimatedGroup>
          </div>
        )}

        {/* Diagnostic FAQ Section */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
          <SectionHeading
            badge="ENGINEERING BENCH QA"
            badgeVariant="orange"
            title="Frequently Asked Hardware Diagnostic Questions"
            subtitle="Verified answers from our Bengaluru technical team."
            align="left"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700">
              <div className="font-headline font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                Can a liquid-damaged laptop motherboard be fixed without replacement?
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Many laptop service inquiries involve motherboard-level faults rather than complete unit failure. Component-level diagnostics, cleaning, and replacing damaged power rail capacitors or chips can often resolve the fault without replacing the entire board.
              </p>
            </div>

            <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700">
              <div className="font-headline font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                How does IT Kingdom protect customer confidential data?
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                We operate strict Non-Disclosure Protocols. Hard drives and NVMe storage units are physically disconnected or air-gapped during screen, battery, hinge, and logic board rework.
              </p>
            </div>

            <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700">
              <div className="font-headline font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                What is the turnaround time for screen and battery replacements?
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Standard laptop screen and battery replacements depend on part availability for your specific laptop model. Our technical team diagnoses the machine and provides an accurate timeline upon inspection.
              </p>
            </div>

            <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 border border-slate-200 dark:border-slate-700">
              <div className="font-headline font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                Do you provide GST tax invoices for IT hardware purchases?
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Yes, all product sales and commercial IT services include official GST invoices with HSN/SAC codes for complete 18% input tax credit reimbursement.
              </p>
            </div>
          </div>
        </div>

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
