import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Search,
  SlidersHorizontal,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Zap,
  ShoppingBag,
  ShoppingCart,
  MessageSquare,
  Send,
  X,
  Filter,
  Check,
  Layers,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import {
  ACCESSORY_CATEGORIES,
  ACCESSORY_PRODUCTS,
  AccessoryCategoryMeta,
  AccessoryProduct,
  getCategoryBySlug,
  getProductsByCategory,
  resolveCategorySlug,
  formatINR,
} from '../data/accessoriesData';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { ProductOptionsModal } from '../components/accessories/ProductOptionsModal';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Icon3D } from '../components/icons3d';
import { getWhatsAppFallbackUrl } from '../services/sheetService';

interface AccessoriesScreenProps {
  onOpenBooking?: () => void;
}

export const AccessoriesScreen: React.FC<AccessoriesScreenProps> = ({ onOpenBooking }) => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { addItem, openCart } = useCart();
  const shouldReduceMotion = useReducedMotion();

  // Active Category State (from URL param or search query or 'all')
  const activeCategorySlug = useMemo(() => {
    if (categorySlug) return resolveCategorySlug(categorySlug.toLowerCase());
    const qCat = searchParams.get('category');
    if (qCat) return resolveCategorySlug(qCat.toLowerCase());
    return null;
  }, [categorySlug, searchParams]);

  const activeCategoryMeta: AccessoryCategoryMeta | undefined = useMemo(() => {
    if (!activeCategorySlug) return undefined;
    return getCategoryBySlug(activeCategorySlug);
  }, [activeCategorySlug]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [priceRange, setPriceRange] = useState<'all' | 'under-1000' | '1000-3000' | '3000-7000' | 'above-7000'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'availability' | 'name'>('featured');
  const [stockOnly, setStockOnly] = useState(false);

  // Modals & Drawers State
  const [selectedProductForOptions, setSelectedProductForOptions] = useState<AccessoryProduct | null>(null);
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);

  const productListingRef = useRef<HTMLDivElement>(null);

  // Sync category selection with URL
  const handleSelectCategory = (slug: string) => {
    const canonical = resolveCategorySlug(slug);
    navigate(`/shop/it-accessories/${canonical}`);
    if (productListingRef.current) {
      const topOffset = productListingRef.current.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });
    }
  };

  const handleBackToAllCategories = () => {
    navigate('/shop/it-accessories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (product: AccessoryProduct) => {
    setSelectedProductForOptions(product);
    setIsOptionsModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriceRange('all');
    setStockOnly(false);
    setSortBy('featured');
  };

  const [liveProducts, setLiveProducts] = useState<AccessoryProduct[]>(ACCESSORY_PRODUCTS);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/products')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((items: any[]) => {
        if (!isMounted || !Array.isArray(items)) return;
        const accItems = items.filter((p) => p.isAccessory || (p.id && String(p.id).startsWith('ACC-')));
        if (accItems.length > 0) {
          const formatted: AccessoryProduct[] = accItems.map((p) => {
            const fallback = ACCESSORY_PRODUCTS.find((ap) => ap.id === p.id || ap.code === p.code);
            const canonicalSlug = p.categorySlug || fallback?.categorySlug || resolveCategorySlug(p.category) || 'accessories';
            const priceNum = p.price !== undefined ? Number(p.price) : (fallback?.basePrice || 0);
            const salePriceNum = p.salePrice !== undefined && p.salePrice !== null ? Number(p.salePrice) : (fallback?.salePrice || null);
            const isSale = Boolean(p.isSaleActive);

            if (fallback) {
              return {
                ...fallback,
                name: p.name || fallback.name,
                categoryName: p.category || fallback.categoryName,
                categorySlug: canonicalSlug,
                basePrice: priceNum,
                baseMrp: p.baseMrp !== undefined ? Number(p.baseMrp) : priceNum,
                salePrice: isSale ? salePriceNum : null,
                isSaleActive: isSale,
                saleBadge: p.saleBadge || fallback.saleBadge || '',
                discountPercent: p.discountPercent || fallback.discountPercent || 0,
                inStock: p.inStock !== false && String(p.stockStatus || '').toLowerCase() !== 'out of stock',
                warranty: p.warranty || fallback.warranty,
                description: p.description || fallback.description,
                image: p.imageUrl || p.image || fallback.image,
              };
            }

            return {
              id: p.id,
              code: p.code || p.id,
              name: p.name || '',
              brand: p.brand || 'IT Kingdom',
              categorySlug: canonicalSlug,
              categoryName: p.category || 'Accessories',
              basePrice: priceNum,
              baseMrp: p.baseMrp !== undefined ? Number(p.baseMrp) : priceNum,
              salePrice: isSale ? salePriceNum : null,
              isSaleActive: isSale,
              saleBadge: p.saleBadge || '',
              discountPercent: p.discountPercent || 0,
              inStock: p.inStock !== false && String(p.stockStatus || '').toLowerCase() !== 'out of stock',
              totalStock: p.totalStock || 10,
              warranty: p.warranty || '1-Year Warranty',
              image: p.imageUrl || p.image || '',
              description: p.description || '',
              specs: p.specs || [],
              compatibilityNotes: p.compatibilityNotes || [],
              variants: p.variants && p.variants.length > 0 ? p.variants : [],
              optionGroups: p.optionGroups && p.optionGroups.length > 0 ? p.optionGroups : [],
              rating: 4.8,
              reviewCount: 45,
              fallbackIcon: 'inventory_2',
            };
          });
          setLiveProducts(formatted);
        }
      })
      .catch(() => {
        // Fallback to ACCESSORY_PRODUCTS gracefully
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter & sort products
  const displayedProducts = useMemo(() => {
    let prods = activeCategorySlug
      ? liveProducts.filter((p) => resolveCategorySlug(p.categorySlug) === activeCategorySlug)
      : liveProducts;

    if (stockOnly) {
      prods = prods.filter((p) => p.inStock);
    }

    if (priceRange !== 'all') {
      prods = prods.filter((p) => {
        const effectivePrice = (p.isSaleActive && p.salePrice && p.salePrice < p.basePrice)
          ? p.salePrice
          : p.basePrice;
        if (priceRange === 'under-1000') return effectivePrice < 1000;
        if (priceRange === '1000-3000') return effectivePrice >= 1000 && effectivePrice <= 3000;
        if (priceRange === '3000-7000') return effectivePrice > 3000 && effectivePrice <= 7000;
        if (priceRange === 'above-7000') return effectivePrice > 7000;
        return true;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      prods = prods.filter((p) => {
        const text = `${p.name} ${p.brand} ${p.categoryName} ${p.code} ${p.id} ${p.description} ${(p.specs || []).join(' ')} ${(p.compatibilityNotes || []).join(' ')}`.toLowerCase();
        return text.includes(q);
      });
    }

    return [...prods].sort((a, b) => {
      if (sortBy === 'price-asc') {
        const priceA = a.isSaleActive && a.salePrice ? a.salePrice : a.basePrice;
        const priceB = b.isSaleActive && b.salePrice ? b.salePrice : b.basePrice;
        return priceA - priceB;
      }
      if (sortBy === 'price-desc') {
        const priceA = a.isSaleActive && a.salePrice ? a.salePrice : a.basePrice;
        const priceB = b.isSaleActive && b.salePrice ? b.salePrice : b.basePrice;
        return priceB - priceA;
      }
      if (sortBy === 'availability') return (b.inStock ? 1 : 0) - (a.inStock ? 1 : 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [activeCategorySlug, searchQuery, priceRange, sortBy, stockOnly, liveProducts]);

  const totalStoreProducts = liveProducts.length;
  const isFiltered = searchQuery !== '' || priceRange !== 'all' || stockOnly || sortBy !== 'featured';

  return (
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#071324] text-slate-900 dark:text-slate-100 pb-24">
      <SEO
        title={
          activeCategoryMeta
            ? `${activeCategoryMeta.name} — Computer Accessories & Spares | IT Kingdom Bengaluru`
            : 'Computer Accessories & Spares — RAM, SSDs, Chargers, Keyboards | IT Kingdom'
        }
        description={
          activeCategoryMeta
            ? `${activeCategoryMeta.description} Genuine stock with 18% GST invoice and same-day delivery across Bengaluru.`
            : 'Find the right accessories, upgrades and replacement parts for your setup. Genuine RAM, NVMe SSDs, chargers, keyboards, cooling fans, and spare parts.'
        }
        canonicalPath={activeCategorySlug ? `/shop/it-accessories/${activeCategorySlug}` : '/shop/it-accessories'}
      />

      {/* Shop Header Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-[#071324] to-[#071324] text-white pt-10 pb-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5 font-medium flex-wrap">
            <Link to="/" className="hover:text-blue-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="size-3 text-slate-600" />
            <Link to="/shop" className="hover:text-blue-400 transition-colors">
              Shop
            </Link>
            <ChevronRight className="size-3 text-slate-600" />
            {activeCategoryMeta ? (
              <>
                <button
                  type="button"
                  onClick={handleBackToAllCategories}
                  className="hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Computer Accessories &amp; Spares
                </button>
                <ChevronRight className="size-3 text-slate-600" />
                <span className="text-white font-semibold">{activeCategoryMeta.name}</span>
              </>
            ) : (
              <span className="text-white font-semibold">Computer Accessories &amp; Spares</span>
            )}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold">
                  <Sparkles className="size-3.5" />
                  <span>Verified Hardware · Genuine Brand Spares</span>
                </div>
                <span className="text-xs font-mono font-medium text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700">
                  {totalStoreProducts} Products in 12 Categories
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-headline tracking-tight leading-tight">
                {activeCategoryMeta ? (
                  activeCategoryMeta.name
                ) : (
                  <>
                    Computer Accessories &amp; <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Spares</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {activeCategoryMeta
                  ? activeCategoryMeta.description
                  : 'Find the right accessories, upgrades and replacement parts for your setup. Genuine DDR4/DDR5 RAM, NVMe SSDs, OEM power adapters, mechanical keyboards, cooling accessories, and verified replacement components.'}
              </p>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-400" />
                  <span>18% GST Invoicing Included</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="size-4 text-blue-400" />
                  <span>Free Delivery on orders above ₹999</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="size-4 text-amber-400" />
                  <span>Same-Day Bengaluru Dispatch</span>
                </div>
              </div>
            </div>

            {/* Header Right Assistance Pill */}
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-medium">B2B &amp; Retail Spares Quotes</span>
                  <Badge variant="outline" size="sm" className="font-mono text-[11px] text-amber-300 border-amber-400/30">
                    Fast Quotes
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Looking for custom RAM/SSD quantities or enterprise procurement? Get official GST quotes within 30 minutes.
                </p>
                <a
                  href={getWhatsAppFallbackUrl(settings.whatsapp, 'Hello IT Kingdom, I would like to enquire about hardware accessories and bulk availability.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] shadow-md transition-colors cursor-pointer"
                >
                  <MessageSquare className="size-4" />
                  <span>Enquire via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8" ref={productListingRef}>

        {/* Horizontally Scrollable Category Chips Navigation */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Layers className="size-3.5 text-blue-600 dark:text-blue-400" />
              <span>Filter by Product Category</span>
            </span>
            <span className="text-xs text-slate-400">
              {activeCategoryMeta ? `Selected: ${activeCategoryMeta.name}` : 'All 12 Categories'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {/* "All" Category Chip */}
            <button
              type="button"
              onClick={handleBackToAllCategories}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                !activeCategorySlug
                  ? 'bg-[#0059bb] text-white shadow-md ring-2 ring-blue-500/30'
                  : 'bg-white dark:bg-[#0e1726] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600'
              }`}
            >
              <span>All Categories</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${!activeCategorySlug ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                {totalStoreProducts}
              </span>
            </button>

            {/* 12 Individual Category Chips */}
            {ACCESSORY_CATEGORIES.map((cat) => {
              const isSelected = activeCategorySlug === cat.slug;
              const count = liveProducts.filter((p) => resolveCategorySlug(p.categorySlug) === cat.slug).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                    isSelected
                      ? 'bg-[#0059bb] text-white font-bold shadow-md ring-2 ring-blue-500/30'
                      : 'bg-white dark:bg-[#0e1726] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  <span>{cat.shortLabel}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* If NO category is selected, show Visual Category Cards Grid */}
        {!activeCategorySlug && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-bold font-headline text-slate-900 dark:text-slate-100">
                  Shop by Computer Category
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select a category card to inspect specialized variants, compatibility charts, and live stock
                </p>
              </div>
            </div>

            {/* 12 Visual Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {ACCESSORY_CATEGORIES.map((cat, idx) => {
                const count = liveProducts.filter((p) => resolveCategorySlug(p.categorySlug) === cat.slug).length;

                return (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.2, delay: shouldReduceMotion ? 0 : idx * 0.02 }}
                    whileHover={{ y: -4 }}
                    className="specular-shine bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer"
                    onClick={() => handleSelectCategory(cat.slug)}
                  >
                    <div>
                      {/* Category Visual */}
                      <div className="h-36 bg-slate-50 dark:bg-slate-900/60 overflow-hidden relative flex items-center justify-center p-3 group-hover:bg-blue-50/40 dark:group-hover:bg-blue-950/20 transition-colors">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-108 transition-transform duration-500 ease-out"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (!target.src.includes('it-kingdom-logo.png')) {
                              target.src = '/assets/brand/it-kingdom-logo.png';
                            }
                          }}
                        />
                        <div className="absolute top-2.5 right-2.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                            {count} {count === 1 ? 'Product' : 'Products'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-1.5">
                        <h3 className="font-bold font-headline text-sm sm:text-base text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {cat.description}
                        </p>

                        {/* Highlight Specs Chips */}
                        <div className="pt-2 flex flex-wrap gap-1">
                          {cat.highlights.slice(0, 2).map((h, i) => (
                            <span
                              key={i}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 truncate max-w-full"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-[#0059bb] dark:text-blue-400">
                      <span>View Products</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Product Listing and Filter Controls */}
        <section className="space-y-6">
          {/* Controls Bar: Search, Price Range, In Stock, Sorting */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1726] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Title / Counter / Clear */}
            <div className="flex items-center justify-between sm:justify-start gap-3">
              {activeCategorySlug && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBackToAllCategories}
                  leftIcon={<ArrowLeft className="size-3.5" />}
                  className="rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                >
                  All Categories
                </Button>
              )}
              <div>
                <h2 className="text-sm sm:text-base font-bold font-headline text-slate-900 dark:text-slate-100">
                  {activeCategoryMeta?.name || 'All Hardware Products & Spares'}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Showing {displayedProducts.length} {displayedProducts.length === 1 ? 'item' : 'items'}
                  </span>
                  {isFiltered && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Filter Controls: Search Input, Price Range, Stock Checkbox, Sort */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
              {/* Search Bar with Search Icon */}
              <div className="relative min-w-[200px] flex-1 sm:flex-none">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, brand, SKU..."
                  className="w-full pl-8 pr-7 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Price Range Dropdown */}
              <select
                value={priceRange}
                onChange={(e: any) => setPriceRange(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-hidden cursor-pointer"
              >
                <option value="all">All Prices</option>
                <option value="under-1000">Under ₹1,000</option>
                <option value="1000-3000">₹1,000 – ₹3,000</option>
                <option value="3000-7000">₹3,000 – ₹7,000</option>
                <option value="above-7000">Above ₹7,000</option>
              </select>

              {/* Sort dropdown */}
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-hidden cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="availability">Stock Availability</option>
                <option value="name">Name (A-Z)</option>
              </select>

              {/* In stock checkbox */}
              <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer shrink-0 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <input
                  type="checkbox"
                  checked={stockOnly}
                  onChange={(e) => setStockOnly(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </div>

          {/* Products Grid: 4 cols on wide desktop, 3 on medium, 2 on mobile, 1 on narrow */}
          {displayedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
              <ShoppingBag className="size-12 mx-auto text-slate-300 dark:text-slate-600" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                No matching accessories found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try adjusting your search keywords, price filter, or reset your filters to view all available hardware inventory.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                leftIcon={<RotateCcw className="size-3.5" />}
                className="rounded-xl text-xs cursor-pointer"
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {displayedProducts.map((prod) => {
                const isSale = Boolean(prod.isSaleActive && prod.salePrice && prod.salePrice < prod.basePrice);
                const activePrice = isSale ? prod.salePrice! : prod.basePrice;
                const originalBasePrice = prod.basePrice;
                const mrp = prod.baseMrp;
                const savings = Math.max(0, (isSale ? originalBasePrice : mrp) - activePrice);
                const savingsPercent = mrp > 0 ? Math.round(((mrp - activePrice) / mrp) * 100) : 0;

                return (
                  <motion.div
                    key={prod.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4 }}
                    className="specular-shine bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge variant={prod.inStock ? 'success' : 'destructive'} size="sm">
                          {prod.inStock ? 'In Stock' : 'Out of Stock'}
                        </Badge>
                        <span className="text-[11px] font-mono text-slate-400 truncate max-w-[120px]">
                          {prod.brand}
                        </span>
                      </div>

                      {/* Image */}
                      <div
                        className="h-38 bg-slate-50 dark:bg-slate-900/60 rounded-xl overflow-hidden flex items-center justify-center p-3 mb-3 cursor-pointer relative"
                        onClick={() => handleOpenProduct(prod)}
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (!target.src.includes('it-kingdom-logo.png')) {
                              target.src = '/assets/brand/it-kingdom-logo.png';
                            }
                          }}
                        />
                        {isSale && (
                          <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#cd4811] text-white shadow-xs flex items-center gap-1">
                            <Sparkles className="size-3" />
                            <span>{prod.saleBadge || `${prod.discountPercent || Math.round(((originalBasePrice - activePrice) / originalBasePrice) * 100)}% OFF`}</span>
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3
                        onClick={() => handleOpenProduct(prod)}
                        className="font-bold text-xs sm:text-sm font-headline text-slate-900 dark:text-slate-100 line-clamp-2 mb-1.5 cursor-pointer group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors"
                      >
                        {prod.name}
                      </h3>

                      {/* Specs Bullets */}
                      {prod.specs && prod.specs.length > 0 && (
                        <ul className="space-y-1 mb-3 text-[11px] text-slate-500 dark:text-slate-400">
                          {prod.specs.slice(0, 2).map((s, idx) => (
                            <li key={idx} className="flex items-center gap-1.5 truncate">
                              <span className="size-1 rounded-full bg-blue-500 shrink-0" />
                              <span className="truncate">{s}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Price Section */}
                      <div className="pt-2 mb-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className={`text-base sm:text-lg font-black font-headline ${isSale ? 'text-[#cd4811] dark:text-orange-400' : 'text-[#0059bb] dark:text-blue-400'}`}>
                            {formatINR(activePrice)}
                          </span>
                          {isSale && originalBasePrice > activePrice && (
                            <>
                              <span className="text-xs line-through text-slate-400 font-semibold">
                                {formatINR(originalBasePrice)}
                              </span>
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                                Save {formatINR(originalBasePrice - activePrice)}
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {prod.variants.length > 1 ? `${prod.variants.length} compatible options` : 'Standard verified variant'}
                        </span>
                      </div>
                    </div>

                    {/* Card Actions: Primary Add to Cart / Configure + Secondary Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!prod.inStock}
                        onClick={() => {
                          if (prod.variants && prod.variants.length > 1) {
                            handleOpenProduct(prod);
                          } else {
                            addItem(
                              {
                                productId: prod.id,
                                productName: prod.name,
                                productImage: prod.image,
                                categorySlug: prod.categorySlug,
                                categoryName: prod.categoryName,
                                variantSku: prod.variants[0]?.sku || prod.id,
                                variantName: prod.variants[0]?.name || prod.name,
                                selectedOptions: prod.variants[0]?.options || {},
                                specsSnippet: (prod.specs || []).slice(0, 2).join(' • '),
                                unitPrice: activePrice,
                                mrp: prod.baseMrp,
                                maxStock: prod.totalStock || 10,
                                warranty: prod.warranty,
                              },
                              1
                            );
                            openCart();
                          }
                        }}
                        leftIcon={<ShoppingCart className="size-3.5" />}
                        className="py-2.5 rounded-xl text-xs font-semibold bg-[#0059bb] hover:bg-[#00428d] text-white shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        {prod.variants && prod.variants.length > 1 ? 'Configure' : 'Add to Cart'}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenProduct(prod)}
                        leftIcon={<Send className="size-3.5" />}
                        className="py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Details
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Dynamic Product Options & Compatibility Modal */}
      <ProductOptionsModal
        product={selectedProductForOptions}
        isOpen={isOptionsModalOpen}
        onClose={() => setIsOptionsModalOpen(false)}
      />
    </div>
  );
};
