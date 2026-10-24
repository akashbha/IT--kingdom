import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Laptop,
  Monitor,
  Video,
  Network,
  Cpu,
  Package,
  ArrowRight,
  Search,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react';
import { ProductCard } from '../../components/common/ProductCard';
import { SEO } from '../../components/SEO';

const CATEGORY_META = {
  laptops: {
    label: 'Laptops',
    description: 'Enterprise ThinkPads, Latitudes & EliteBooks certified with chip-level diagnostics.',
    icon: Laptop,
    gradient: 'from-blue-600/20 to-indigo-600/20',
    border: 'border-blue-500/30',
  },
  desktops: {
    label: 'Desktops',
    description: 'Mini business towers, tiny form-factors & custom high-performance workstations.',
    icon: Monitor,
    gradient: 'from-emerald-600/20 to-teal-600/20',
    border: 'border-emerald-500/30',
  },
  accessories: {
    label: 'Accessories',
    description: 'High-speed NVMe SSDs, RAM modules, cables, power bricks & thermal accessories.',
    icon: Cpu,
    gradient: 'from-amber-600/20 to-orange-600/20',
    border: 'border-amber-500/30',
  },
  cctv: {
    label: 'CCTV',
    description: 'Surveillance HD dome cameras, NVR kits, PoE security systems & accessories.',
    icon: Video,
    gradient: 'from-purple-600/20 to-pink-600/20',
    border: 'border-purple-500/30',
  },
  network: {
    label: 'Network',
    description: 'Gigabit switches, enterprise routers, Wi-Fi 6 access points & structured cabling.',
    icon: Network,
    gradient: 'from-cyan-600/20 to-blue-600/20',
    border: 'border-cyan-500/30',
  },
};

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetch('/api/products')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          const list = Array.isArray(data) ? data : data.products || [];
          setProducts(list);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error('Error fetching public products:', err);
          setError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Group products by category
  const categoryGroups = useMemo(() => {
    const map = {};

    // Initialize with standard categories
    Object.keys(CATEGORY_META).forEach((key) => {
      map[key] = {
        key,
        name: CATEGORY_META[key].label,
        count: 0,
        items: [],
      };
    });

    products.forEach((p) => {
      const catKey = (p.category || 'accessories').toLowerCase().trim();
      if (!map[catKey]) {
        map[catKey] = {
          key: catKey,
          name: p.category || 'Hardware',
          count: 0,
          items: [],
        };
      }
      map[catKey].count += 1;
      map[catKey].items.push(p);
    });

    return Object.values(map);
  }, [products]);

  // Featured Items (first 4 products)
  const featuredItems = useMemo(() => {
    return products.slice(0, 4);
  }, [products]);

  // Filtered products if search query is entered
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      const name = (p.name || '').toLowerCase();
      const desc = (p.description || '').toLowerCase();
      const cat = (p.category || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [products, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#071324] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <SEO
        title="Hardware Shop & Certified Systems | IT Kingdom Bengaluru"
        description="Browse certified refurbished enterprise laptops, business desktops, CCTV surveillance, and IT accessories with warranty assurance."
        canonicalPath="/shop"
      />

      {/* Top Banner / Hero */}
      <section className="relative pt-8 pb-12 overflow-hidden border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-blue-50/50 via-white to-transparent dark:from-slate-900/40 dark:via-[#071324] dark:to-[#071324]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#cd4811]/10 text-[#cd4811] dark:bg-[#cd4811]/20 dark:text-orange-400 border border-[#cd4811]/20 mb-3">
                <Sparkles className="size-3.5" />
                Bengaluru IT Hardware & Certified Store
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Shop Hardware & <br />
                <span className="text-[#0059bb] dark:text-blue-400">Certified Systems</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Direct stock of business ultrabooks, tiny desktops, CCTV equipment, and IT components.
                Every unit includes testing verification and doorstep warranty.
              </p>
            </div>

            {/* Quick Search */}
            <div className="w-full md:w-80 relative">
              <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search laptops, SSD, CCTV..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-400 focus:ring-1 focus:ring-[#0059bb] shadow-xs"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        {/* Search Results if user is actively searching */}
        {searchQuery.trim() && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="size-5 text-[#0059bb]" />
                Search Results for "{searchQuery}" ({searchResults.length})
              </h2>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#0059bb] dark:text-blue-400 hover:underline cursor-pointer"
              >
                Clear Search
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-slate-500 text-sm">
                  No products found matching "{searchQuery}". Clear your search or browse categories below.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {searchResults.map((product) => (
                  <ProductCard
                    key={product.id || product.ID}
                    product={{
                      ...product,
                      id: product.id || product.ID,
                      image: product.imageUrl || product.image,
                      specs: product.description ? [product.description] : [],
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* 4.1 CATEGORY TILES WITH ITEM COUNT */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Explore by Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Select a hardware department to view filtered inventory and real-time stock.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categoryGroups.map((cat) => {
              const meta = CATEGORY_META[cat.key] || {
                label: cat.name,
                description: 'Verified hardware inventory with testing warranty.',
                icon: Package,
                gradient: 'from-slate-600/20 to-slate-800/20',
                border: 'border-slate-700/30',
              };
              const IconComp = meta.icon;

              return (
                <Link
                  key={cat.key}
                  to={`/shop/${cat.key}`}
                  className={`group relative p-6 rounded-2xl border ${meta.border} bg-white dark:bg-slate-900/80 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer`}
                >
                  {/* Subtle corner gradient */}
                  <div
                    className={`absolute -right-12 -top-12 size-36 rounded-full bg-gradient-to-br ${meta.gradient} blur-2xl group-hover:scale-125 transition-transform duration-500`}
                  />

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="size-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 group-hover:bg-[#0059bb] group-hover:text-white dark:group-hover:bg-blue-600 transition-colors">
                        <IconComp className="size-6" />
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                      {meta.label}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {meta.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-[#0059bb] dark:text-blue-400">
                    <span>Browse {meta.label}</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4.1 FEATURED ITEMS (FIRST 4 PRODUCTS) */}
        <section className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[#cd4811]" />
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Featured Items
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Top picks from our Bengaluru service hub inventory ready for immediate dispatch.
              </p>
            </div>
            <Link
              to="/shop/laptops"
              className="text-xs sm:text-sm font-semibold text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              View all inventory <ArrowRight className="size-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse p-5"
                />
              ))}
            </div>
          ) : featuredItems.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Package className="size-8 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No featured items available right now.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredItems.map((product) => (
                <ProductCard
                  key={product.id || product.ID}
                  product={{
                    ...product,
                    id: product.id || product.ID,
                    image: product.imageUrl || product.image,
                    specs: product.description ? [product.description] : [],
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* Value Proposition Strip */}
        <section className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-[#cd4811]/20 border border-[#cd4811]/30 flex items-center justify-center text-[#cd4811] shrink-0">
              <ShieldCheck className="size-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold">IT Kingdom 100% Testing Warranty</h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Every refurbished system passes thermal load diagnostics, battery stress-testing, and component burn-in in our Kengeri lab.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/919620969619?text=Hello%20IT%20Kingdom%2C%20I%20have%20an%20inquiry%20regarding%20shop%20hardware."
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-[#cd4811] hover:bg-[#b03d0d] font-semibold text-sm whitespace-nowrap transition-all shadow-md shadow-[#cd4811]/20"
          >
            Direct WhatsApp Inquiry
          </a>
        </section>
      </div>
    </div>
  );
}
