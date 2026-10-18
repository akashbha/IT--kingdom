import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts, PostItem } from '../lib/content';
import { BLOG_POSTS } from '../data/mockData';
import { SEO } from '../components/SEO';

interface BlogScreenProps {
  onOpenBooking: () => void;
}

export const BlogScreen: React.FC<BlogScreenProps> = ({ onOpenBooking }) => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchPosts()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setPosts(items);
        } else {
          // Fallback to local blog posts mapped to PostItem shape so site is never empty
          const fallbackItems: PostItem[] = BLOG_POSTS.map((p) => ({
            title: p.title,
            slug: p.id,
            category: p.category,
            summary: p.excerpt,
            image: p.image,
            date: p.date,
          }));
          setPosts(fallbackItems);
        }
      })
      .catch((err) => {
        console.warn('Failed to load posts from API, using fallback:', err);
        if (!isMounted) return;
        const fallbackItems: PostItem[] = BLOG_POSTS.map((p) => ({
          title: p.title,
          slug: p.id,
          category: p.category,
          summary: p.excerpt,
          image: p.image,
          date: p.date,
        }));
        setPosts(fallbackItems);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute unique categories
  const categories = ['All', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))];

  const filteredPosts = posts.filter((p) => {
    const matchesTag = selectedTag === 'All' || p.category === selectedTag;
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.summary.toLowerCase().includes(search.toLowerCase());
    return matchesTag && matchesSearch;
  });

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Technical Troubleshooting & IT Guides | IT Kingdom"
        description="Hardware diagnostic manuals, chip-level logic board guides, CCTV blueprints, and network troubleshooting written by senior engineers in Bengaluru."
        canonicalPath="/blog"
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="text-[#a73400] text-[10px] font-bold tracking-widest uppercase block mb-1">
            HARDWARE INSIGHTS &amp; DIAGNOSTIC MANUALS
          </span>
          <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
            Technical Troubleshooting &amp; IT Guides
          </h1>
          <p className="text-base text-[#414754] mt-2 leading-relaxed">
            Written by senior chip-level micro-soldering engineers and network architects with 12+ years of bench diagnostics experience in Bengaluru.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {categories.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
                  selectedTag === tag
                    ? 'bg-[#0059bb] text-white shadow-sm'
                    : 'bg-white text-[#414754] border border-[#e5eeff] hover:bg-[#eff4ff]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <span className="material-symbols-outlined absolute left-3 top-2 text-[18px] text-[#717786]">
              search
            </span>
            <input
              type="text"
              placeholder="Search guides..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#e5eeff] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500">Loading published guides...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#e5eeff] text-slate-500">
            <span className="material-symbols-outlined text-4xl mb-2 text-slate-400">menu_book</span>
            <p className="text-sm font-medium">No diagnostic guides found matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-[#e5eeff] hover:shadow-lg transition-all flex flex-col justify-between group"
              >
                <div>
                  <Link to={`/blog/${post.slug}`} className="block w-full h-48 bg-slate-100 overflow-hidden">
                    {post.image ? (
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        alt={post.title}
                        src={post.image}
                        loading="lazy"
                        width={600}
                        height={340}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <span className="material-symbols-outlined text-4xl">article</span>
                      </div>
                    )}
                  </Link>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-[#414754] text-[10px] font-bold mb-2">
                      {post.category && (
                        <span className="bg-[#dce9ff] px-2 py-0.5 rounded text-[#0059bb]">
                          {post.category}
                        </span>
                      )}
                      <span>•</span>
                      <span>{post.date || 'Recent'}</span>
                    </div>

                    <Link to={`/blog/${post.slug}`}>
                      <h3 className="font-headline font-semibold text-base text-[#0b1c30] group-hover:text-[#0059bb] transition-colors cursor-pointer mb-2 leading-snug">
                        {post.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-[#414754] line-clamp-3 leading-relaxed">
                      {post.summary}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-5 pt-0 flex items-center justify-between text-xs text-[#414754] border-t border-[#eff4ff] mt-4 pt-3">
                  <span className="text-[11px] text-slate-500">IT Kingdom Lab</span>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="text-[#0059bb] font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Read Guide</span>
                    <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Diagnostic FAQ Section */}
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-[#e5eeff] shadow-sm space-y-6">
          <div className="max-w-2xl">
            <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
              Frequently Asked Hardware Diagnostic Questions
            </h3>
            <p className="text-xs text-[#414754] mt-1">
              Common questions answered by our Bengaluru engineering team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#eff4ff] rounded-xl space-y-1.5">
              <div className="font-bold text-xs text-[#0b1c30]">
                Can a liquid-damaged MacBook logic board be fixed without replacement?
              </div>
              <p className="text-xs text-[#414754] leading-relaxed">
                Yes! Authorized centers usually demand ₹45,000+ for whole board replacements. In 85% of cases, ultrasonic chemical cleaning and replacing shorted ceramic capacitors or charging IC power rails restores the board completely for a fraction of the cost.
              </p>
            </div>

            <div className="p-4 bg-[#eff4ff] rounded-xl space-y-1.5">
              <div className="font-bold text-xs text-[#0b1c30]">
                How does IT Kingdom protect customer confidential data?
              </div>
              <p className="text-xs text-[#414754] leading-relaxed">
                We operate strict Non-Disclosure Protocols. Hard drives and NVMe storage units are physically disconnected or air-gapped during screen, battery, hinge, and logic board rework.
              </p>
            </div>

            <div className="p-4 bg-[#eff4ff] rounded-xl space-y-1.5">
              <div className="font-bold text-xs text-[#0b1c30]">
                What is the turnaround time for screen and battery replacements?
              </div>
              <p className="text-xs text-[#414754] leading-relaxed">
                Most OEM laptop batteries and standard FHD/OLED displays are replaced in 45 minutes to 3 hours on the same day at our Indiranagar and Chandra Layout Hubs.
              </p>
            </div>

            <div className="p-4 bg-[#eff4ff] rounded-xl space-y-1.5">
              <div className="font-bold text-xs text-[#0b1c30]">
                Do you provide GST tax invoices for IT hardware purchases?
              </div>
              <p className="text-xs text-[#414754] leading-relaxed">
                Yes, 100% of our new and refurbished products and AMC contracts include official GST invoices with HSN/SAC codes for complete 18% input tax credit reimbursement.
              </p>
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              onClick={onOpenBooking}
              className="bg-[#cd4811] hover:bg-[#a73400] text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow transition-all cursor-pointer"
            >
              Have a Specific Device Issue? Request Free Diagnosis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
