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
} from 'lucide-react';
import { SEO } from '../components/SEO';
import {
  ACCESSORY_CATEGORIES,
  ACCESSORY_PRODUCTS,
  AccessoryCategoryMeta,
  AccessoryProduct,
  getCategoryBySlug,
  getProductsByCategory,
  formatINR,
} from '../data/accessoriesData';
import { useSettings } from '../context/SettingsContext';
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
  const shouldReduceMotion = useReducedMotion();

  // Active Category State (from URL param or search query or 'all')
  const activeCategorySlug = useMemo(() => {
    if (categorySlug) return categorySlug.toLowerCase();
    const qCat = searchParams.get('category');
    if (qCat) return qCat.toLowerCase();
    return null;
  }, [categorySlug, searchParams]);

  const activeCategoryMeta: AccessoryCategoryMeta | undefined = useMemo(() => {
    if (!activeCategorySlug) return undefined;
    return getCategoryBySlug(activeCategorySlug);
  }, [activeCategorySlug]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'availability' | 'name'>('featured');
  const [stockOnly, setStockOnly] = useState(false);

  // Modals & Drawers State
  const [selectedProductForOptions, setSelectedProductForOptions] = useState<AccessoryProduct | null>(null);
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);

  const productListingRef = useRef<HTMLDivElement>(null);

  // Sync category selection with URL
  const handleSelectCategory = (slug: string) => {
    navigate(`/shop/it-accessories/${slug}`);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const handleBackToAllCategories = () => {
    navigate('/shop/it-accessories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (product: AccessoryProduct) => {
    setSelectedProductForOptions(product);
    setIsOptionsModalOpen(true);
  };

  // Filter & sort products
  const displayedProducts = useMemo(() => {
    let prods = activeCategorySlug
      ? getProductsByCategory(activeCategorySlug)
      : ACCESSORY_PRODUCTS;

    if (stockOnly) {
      prods = prods.filter((p) => p.inStock);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      prods = prods.filter((p) => {
        const text = `${p.name} ${p.brand} ${p.categoryName} ${p.description} ${(p.specs || []).join(' ')}`.toLowerCase();
        return text.includes(q);
      });
    }

    return [...prods].sort((a, b) => {
      if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
      if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
      if (sortBy === 'availability') return (b.inStock ? 1 : 0) - (a.inStock ? 1 : 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [activeCategorySlug, searchQuery, sortBy, stockOnly]);

  return (
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#071324] text-slate-900 dark:text-slate-100 pb-24">
      <SEO
        title={
          activeCategoryMeta
            ? `${activeCategoryMeta.name} — IT Kingdom Computer Accessories Bengaluru`
            : 'Computer & Laptop IT Accessories Store Bengaluru — IT Kingdom'
        }
        description={
          activeCategoryMeta
            ? `${activeCategoryMeta.description} Genuine stock with 18% GST invoice and same-day delivery across Bengaluru.`
            : 'Buy genuine computer accessories in Bengaluru: NVMe SSDs, DDR4/DDR5 RAM, laptop chargers, keyboards, cooling pads and replacement parts with warranty.'
        }
        canonicalPath={activeCategorySlug ? `/shop/it-accessories/${activeCategorySlug}` : '/shop/it-accessories'}
      />

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-[#071324] to-[#071324] text-white pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-6 font-medium">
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
                  onClick={handleBackToAllCategories}
                  className="hover:text-blue-400 transition-colors cursor-pointer"
                >
                  IT Accessories
                </button>
                <ChevronRight className="size-3 text-slate-600" />
                <span className="text-white font-semibold">{activeCategoryMeta.name}</span>
              </>
            ) : (
              <span className="text-white font-semibold">IT Accessories</span>
            )}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-semibold">
                <Sparkles className="size-3.5" />
                <span>Verified Hardware · Genuine Brand Spares</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-headline tracking-tight leading-tight">
                {activeCategoryMeta ? (
                  activeCategoryMeta.name
                ) : (
                  <>
                    IT Kingdom <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Accessories Store</span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {activeCategoryMeta
                  ? activeCategoryMeta.description
                  : 'Upgrade and repair your laptops, desktops, and workstations with genuine DDR4/DDR5 RAM, NVMe SSDs, OEM power adapters, mechanical keyboards, cooling accessories, and replacement screens.'}
              </p>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-400" />
                  <span>GST Invoicing Included</span>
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
                  <span className="text-xs text-slate-300 font-medium">B2B &amp; Retail Hardware Quotes</span>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10" ref={productListingRef}>
        {/* If NO category is selected, show 14 Visual Category Cards First */}
        {!activeCategorySlug ? (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-headline text-slate-900 dark:text-slate-100">
                  Browse by Hardware Category
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Select a category to view compatible variants, specifications and live inventory
                </p>
              </div>
            </div>

            {/* 14 Visual Category Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {ACCESSORY_CATEGORIES.map((cat, idx) => {
                const count = getProductsByCategory(cat.slug).length;

                return (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.25, delay: shouldReduceMotion ? 0 : idx * 0.03 }}
                    whileHover={{ y: -4 }}
                    className="specular-shine bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer"
                    onClick={() => handleSelectCategory(cat.slug)}
                  >
                    <div>
                      {/* Category Visual */}
                      <div className="h-40 bg-slate-50 dark:bg-slate-900/60 overflow-hidden relative flex items-center justify-center p-3 group-hover:bg-blue-50/40 dark:group-hover:bg-blue-950/20 transition-colors">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-108 transition-transform duration-500 ease-out"
                          loading="lazy"
                        />
                        <div className="absolute top-3 right-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 shadow-2xs">
                            {count} {count === 1 ? 'Product' : 'Products'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-1.5">
                        <h3 className="font-bold font-headline text-base text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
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
                              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            >
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-[#0059bb] dark:text-blue-400">
                      <span>Browse Products</span>
                      <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Featured Best Sellers Section */}
            <div className="pt-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold font-headline text-slate-900 dark:text-slate-100">
                    Featured IT Accessories & Top Upgrades
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Instant delivery components tested for maximum compatibility
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {ACCESSORY_PRODUCTS.filter((p) => p.featured).map((prod) => {
                  const minPrice = prod.basePrice;
                  const mrp = prod.baseMrp;
                  const savings = Math.max(0, mrp - minPrice);
                  const savingsPercent = mrp > 0 ? Math.round((savings / mrp) * 100) : 0;

                  return (
                    <motion.div
                      key={prod.id}
                      whileHover={{ y: -4 }}
                      className="specular-shine bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                    >
                      <div>
                        {/* Top Badges */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Badge variant="success" size="sm">
                            {prod.inStock ? 'In Stock' : 'Out of Stock'}
                          </Badge>
                          <span className="text-[11px] font-mono text-slate-400 truncate max-w-[130px]">
                            {prod.brand}
                          </span>
                        </div>

                        {/* Image */}
                        <div
                          className="h-36 bg-slate-50 dark:bg-slate-900/60 rounded-xl overflow-hidden flex items-center justify-center p-3 mb-3 cursor-pointer relative"
                          onClick={() => handleOpenProduct(prod)}
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          {savingsPercent > 0 && (
                            <span className="absolute bottom-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                              {savingsPercent}% OFF
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h4
                          onClick={() => handleOpenProduct(prod)}
                          className="font-bold text-xs sm:text-sm font-headline text-slate-900 dark:text-slate-100 line-clamp-2 mb-1 cursor-pointer group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors"
                        >
                          {prod.name}
                        </h4>

                        {/* Price */}
                        <div className="pt-2 mb-3">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base sm:text-lg font-black font-headline text-[#0059bb] dark:text-blue-400">
                              {formatINR(minPrice)}
                            </span>
                            {mrp > minPrice && (
                              <span className="text-xs line-through text-slate-400">
                                {formatINR(mrp)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block">
                            {prod.variants.length > 1 ? `${prod.variants.length} compatible variants` : 'Standard configuration'}
                          </span>
                        </div>
                      </div>

                      {/* Card Action */}
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenProduct(prod)}
                        leftIcon={<ShoppingCart className="size-3.5" />}
                        className="w-full py-2 rounded-xl text-xs font-semibold bg-[#0059bb] hover:bg-[#004799] text-white shadow-xs"
                      >
                        Select Options
                      </Button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : (
          /* ==================================================
             CATEGORY PRODUCT LISTING VIEW
             ================================================== */
          <section className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1726] border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {/* Back button & Title */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBackToAllCategories}
                  leftIcon={<ArrowLeft className="size-3.5" />}
                  className="rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                >
                  All Categories
                </Button>
                <div>
                  <h2 className="text-base font-bold font-headline text-slate-900 dark:text-slate-100">
                    {activeCategoryMeta?.name || 'Category Products'}
                  </h2>
                  <span className="text-xs text-slate-500">
                    {displayedProducts.length} {displayedProducts.length === 1 ? 'product' : 'products'} available
                  </span>
                </div>
              </div>

              {/* Controls: Search & Sort */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                {/* Search */}
                <div className="relative w-full sm:w-64">
                  <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search in this category..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {/* Sort dropdown */}
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-hidden"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="availability">Stock Availability</option>
                  <option value="name">Product Name (A-Z)</option>
                </select>

                {/* In stock checkbox */}
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={stockOnly}
                    onChange={(e) => setStockOnly(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>In Stock Only</span>
                </label>
              </div>
            </div>

            {/* Products Grid */}
            {displayedProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3 bg-white dark:bg-[#0e1726] rounded-2xl border border-slate-200 dark:border-slate-800">
                <ShoppingBag className="size-12 mx-auto text-slate-300 dark:text-slate-600" />
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No matching accessories found
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try adjusting your search query or reset your filters to see all available hardware.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStockOnly(false);
                  }}
                  leftIcon={<RotateCcw className="size-3.5" />}
                  className="rounded-xl text-xs"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {displayedProducts.map((prod) => {
                  const minPrice = prod.basePrice;
                  const mrp = prod.baseMrp;
                  const savings = Math.max(0, mrp - minPrice);
                  const savingsPercent = mrp > 0 ? Math.round((savings / mrp) * 100) : 0;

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
                            {prod.inStock ? `In Stock (${prod.totalStock})` : 'Out of Stock'}
                          </Badge>
                          <span className="text-[11px] font-mono text-slate-400 truncate max-w-[130px]">
                            {prod.brand}
                          </span>
                        </div>

                        {/* Image */}
                        <div
                          className="h-40 bg-slate-50 dark:bg-slate-900/60 rounded-xl overflow-hidden flex items-center justify-center p-3 mb-3 cursor-pointer relative"
                          onClick={() => handleOpenProduct(prod)}
                        >
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          {savingsPercent > 0 && (
                            <span className="absolute bottom-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white shadow-2xs">
                              {savingsPercent}% OFF
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h4
                          onClick={() => handleOpenProduct(prod)}
                          className="font-bold text-xs sm:text-sm font-headline text-slate-900 dark:text-slate-100 line-clamp-2 mb-1.5 cursor-pointer group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors"
                        >
                          {prod.name}
                        </h4>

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

                        {/* Price */}
                        <div className="pt-2 mb-3 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base sm:text-lg font-black font-headline text-[#0059bb] dark:text-blue-400">
                              {formatINR(minPrice)}
                            </span>
                            {mrp > minPrice && (
                              <span className="text-xs line-through text-slate-400">
                                {formatINR(mrp)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block">
                            {prod.variants.length > 1 ? `${prod.variants.length} compatible variants` : 'Standard verified variant'}
                          </span>
                        </div>
                      </div>

                      {/* Card Action */}
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenProduct(prod)}
                        leftIcon={<Send className="size-3.5" />}
                        className="w-full py-2.5 rounded-xl text-xs font-semibold bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] shadow-xs cursor-pointer"
                      >
                        Request Quote
                      </Button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Dynamic Product Options Modal */}
      <ProductOptionsModal
        product={selectedProductForOptions}
        isOpen={isOptionsModalOpen}
        onClose={() => setIsOptionsModalOpen(false)}
      />
    </div>
  );
};
