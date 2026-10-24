import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ProductItem } from '../types';
import { SEO } from '../components/SEO';
import {
  mapSheetToProduct,
  APPROVED_SHOP_CATEGORIES,
  PRIMARY_SHOP_CATEGORIES,
  matchProductCategory,
  categorySlugToLabel,
  categoryLabelToSlug,
} from '../lib/productUtils';
import {
  fetchProducts,
  isSheetConnected,
  submitLead,
  isValidIndianMobile,
  sanitizeIndianPhone,
  getFriendlyErrorMessage,
  getWhatsAppFallbackUrl,
} from '../services/sheetService';
import {
  trackProductInteraction,
  trackWhatsAppClick,
} from '../lib/analytics';
import { trackEvent } from '../lib/tracking';
import { useSettings } from '../context/SettingsContext';
import { SearchInput } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogHeader } from '../components/ui/dialog';
import { TextEffect } from '../components/ui/text-effect';
import { Icon } from '../components/ui/Icon';
import { ProductCard } from '../components/common/ProductCard';
import { AccessoriesModal } from '../components/accessories/AccessoriesModal';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import {
  Building2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  MessageCircle,
  AlertCircle,
  ExternalLink,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Phone,
  Layers,
  Wrench,
  Truck,
  Cpu,
  Laptop,
  Keyboard,
  Monitor,
} from 'lucide-react';
import { Icon3D } from '../components/icons3d';
import { buildShopUrl, trackShopClick } from '../config/shopLinks';

interface ShopScreenProps {
  initialCategory?: string;
  products?: ProductItem[];
  onOpenBooking?: () => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  initialCategory,
  products: initialProducts,
  onOpenBooking,
}) => {
  const { settings } = useSettings();
  const shouldReduceMotion = useReducedMotion();
  const [products, setProducts] = useState<ProductItem[]>(
    initialProducts && initialProducts.length > 0
      ? initialProducts.map((p, idx) => mapSheetToProduct(p, idx))
      : []
  );
  const [isLoading, setIsLoading] = useState(
    !(initialProducts && initialProducts.length > 0)
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const queryCategory = searchParams.get('category');

  const resolvedInitialCategory = useMemo(() => {
    const raw = queryCategory || initialCategory || 'All';
    return categorySlugToLabel(raw);
  }, [queryCategory, initialCategory]);

  const [selectedCategory, setSelectedCategory] = useState<string>(resolvedInitialCategory);
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'name-desc'>('featured');
  const [accessoriesOpen, setAccessoriesOpen] = useState(false);

  const productsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (queryCategory) {
      setSelectedCategory(categorySlugToLabel(queryCategory));
    } else if (initialCategory) {
      setSelectedCategory(categorySlugToLabel(initialCategory));
    }
  }, [queryCategory, initialCategory]);

  const handleSelectCategory = (cat: string, scroll = false) => {
    const normalized = categorySlugToLabel(cat);
    setSelectedCategory(normalized);

    const next = new URLSearchParams(searchParams);
    if (normalized === 'All') {
      next.delete('category');
    } else {
      next.set('category', categoryLabelToSlug(normalized));
    }
    setSearchParams(next, { replace: true });

    if (scroll && productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Product Enquiry Lead Modal State
  const [enquiryProduct, setEnquiryProduct] = useState<ProductItem | null>(null);
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqCompany, setEnqCompany] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqWebsite, setEnqWebsite] = useState('');
  const [isSubmittingEnq, setIsSubmittingEnq] = useState(false);
  const [enqSubmitted, setEnqSubmitted] = useState(false);
  const [enqError, setEnqError] = useState('');
  const [enqRef, setEnqRef] = useState('');

  // Fetch products from backend
  const loadProducts = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      if (initialProducts && initialProducts.length > 0) {
        setProducts(initialProducts.map((p, idx) => mapSheetToProduct(p, idx)));
        setIsLoading(false);
        return;
      }

      if (isSheetConnected()) {
        try {
          const sheetData = await fetchProducts();
          if (Array.isArray(sheetData) && sheetData.length > 0) {
            setProducts(sheetData.map((sp, idx) => mapSheetToProduct(sp, idx)));
            setIsLoading(false);
            return;
          }
        } catch (err: any) {
          console.warn('Backend products fetch warning:', err);
          setFetchError('Could not load live product catalog from backend.');
        }
      }

      setProducts([]);
    } catch (err: any) {
      setFetchError(err?.message || 'Failed to connect to hardware repository.');
    } finally {
      setIsLoading(false);
      if (typeof window !== 'undefined') {
        (window as any).__PRERENDER_READY__ = true;
      }
    }
  };

  useEffect(() => {
    loadProducts();
  }, [initialProducts]);

  // Product counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    APPROVED_SHOP_CATEGORIES.forEach((cat) => {
      counts[cat] = products.filter((p) => matchProductCategory(p, cat)).length;
    });
    return counts;
  }, [products]);

  // Categories list
  const categories = useMemo(() => {
    return ['All', ...APPROVED_SHOP_CATEGORIES];
  }, []);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCat = matchProductCategory(p, selectedCategory);
        const matchesCond =
          selectedCondition === 'All' ||
          (selectedCondition === 'Brand New' && p.condition === 'Brand New') ||
          (selectedCondition === 'Refurbished' && Boolean(p.condition && p.condition.includes('Refurbished')));

        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.id || '').toLowerCase().includes(q) ||
          (p.specs || []).some((s) => s.toLowerCase().includes(q));

        return matchesCat && matchesCond && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
        return 0;
      });
  }, [products, selectedCategory, selectedCondition, searchQuery, sortBy]);

  const handleOpenEnquiry = (prod: ProductItem) => {
    trackProductInteraction('enquire', prod.name, 'quote', prod.category);
    setEnquiryProduct(prod);
    setEnqSubmitted(false);
    setEnqError('');
    setEnqMessage(`Inquiring about availability, specifications and quotation for: ${prod.name}`);
  };

  const handleCloseEnquiry = () => {
    setEnquiryProduct(null);
    setEnqSubmitted(false);
    setEnqError('');
  };

  const handleQuickEnquiry = (topic: string) => {
    setEnqMessage(`Inquiry regarding ${topic}: Please provide availability, configuration options, and quotation.`);
    const el = document.getElementById('hardware-quote-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError('');

    if (enqWebsite.trim() !== '') {
      return;
    }

    if (!isValidIndianMobile(enqPhone)) {
      setEnqError('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(enqPhone);
    setIsSubmittingEnq(true);

    const fullMessage = enquiryProduct
      ? `Product Inquiry: ${enquiryProduct.name} (Code: ${enquiryProduct.id}). Brand: ${enquiryProduct.brand}. Hub: ${enquiryProduct.hubLocation}. Note: ${enqMessage}`
      : `Hardware Procurement Inquiry: ${enqMessage || 'Commercial IT hardware quote request'}`;

    try {
      if (isSheetConnected()) {
        const res = await submitLead({
          kind: 'lead',
          source: enquiryProduct ? 'product' : 'quote',
          name: enqName.trim(),
          phone: cleanPhone,
          email: enqEmail.trim(),
          company: enqCompany.trim(),
          message: fullMessage,
          page: 'shop',
          website: '',
        });

        if (res.ok) {
          setEnqRef(res.ref || `INQ-${Math.floor(1000 + Math.random() * 9000)}`);
          setEnqSubmitted(true);
          return;
        } else {
          setEnqError(res.error || 'Failed to submit inquiry. Please reach us via WhatsApp or phone.');
          return;
        }
      }

      setEnqError('Backend is currently offline. Please reach our hardware desk via WhatsApp or phone.');
    } catch (err: any) {
      setEnqError(getFriendlyErrorMessage(err?.message) || 'Failed to submit inquiry. Please call or WhatsApp us.');
    } finally {
      setIsSubmittingEnq(false);
    }
  };

  const shopBreadcrumbSchema = {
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
        name: 'Hardware Store & Spares',
        item: 'https://itkingdom.in/shop',
      },
    ],
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: shouldReduceMotion
        ? { duration: 0.1 }
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: 'easeOut' },
    },
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0b111e] py-8 sm:py-12">
      <SEO
        title="IT Hardware, Assembled Desktops & Computers in Bengaluru | IT Kingdom"
        description="Browse assembled custom PCs, refurbished laptops, genuine IT accessories, and branded systems from IT Kingdom in Bengaluru with official 18% GST tax invoices."
        canonicalPath="/shop"
        schema={shopBreadcrumbSchema}
        manualPrerenderReady={true}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-10">
        {/* COMPACT PREMIUM HERO SECTION */}
        <section aria-labelledby="shop-hero-heading" className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A2B3C]/5 dark:bg-white/10 border border-[#E5E1DA] dark:border-slate-700 text-[#C49A4A] text-xs font-bold tracking-wide uppercase">
              <Sparkles className="size-3.5 text-[#C49A4A]" />
              <span>Bengaluru Hardware Hub</span>
            </div>

            <div id="shop-hero-heading">
              <h1 className="font-serif font-bold text-2xl sm:text-4xl lg:text-5xl text-[#11181E] dark:text-white tracking-tight leading-tight">
                Genuine IT Hardware — Laptops, Printers, CCTV, and More
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[#3D4F5F] dark:text-slate-300 font-normal leading-relaxed font-sans">
              New and certified refurbished hardware, custom workstation towers, genuine spares, and commercial IT infrastructure with official GST tax invoicing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('shop-categories-grid');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A2B3C] hover:bg-[#0D1620] text-white text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Browse Categories</span>
                <ArrowRight className="size-4 text-[#C49A4A]" />
              </button>

              <Link
                to="/corporate-b2b"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C49A4A] text-[#1A2B3C] dark:text-[#F7F5F2] hover:bg-[#C49A4A]/10 text-xs sm:text-sm font-bold transition-all"
              >
                <Building2 className="size-4 text-[#C49A4A]" />
                <span>Request Bulk Quote</span>
              </Link>
            </div>
          </div>

          {/* Trust Bar Beneath Hero: 1-Year Warranty · GST Invoice · Pan-India Delivery · B2B Quotations */}
          <div className="w-full bg-white dark:bg-[#1A2B3C] text-[#11181E] dark:text-[#F7F5F2] p-4.5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-xs border border-[#E5E1DA] dark:border-slate-800 text-xs font-sans">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4.5 text-[#C49A4A]" />
              <span className="font-bold">1-Year Warranty</span>
            </div>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#E5E1DA]" />
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4.5 text-[#C49A4A]" />
              <span className="font-bold">GST Invoice</span>
            </div>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#E5E1DA]" />
            <div className="flex items-center gap-2">
              <Truck className="size-4.5 text-[#C49A4A]" />
              <span className="font-bold">Pan-India Delivery</span>
            </div>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#E5E1DA]" />
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4.5 text-[#C49A4A]" />
              <span className="font-bold">B2B Quotations</span>
            </div>
          </div>
        </section>

        {/* FOUR ATTRACTIVE CATEGORY CARDS */}
        <section
          id="shop-categories-grid"
          aria-labelledby="categories-heading"
          className="space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="categories-heading"
                className="text-lg sm:text-xl font-headline font-extrabold text-slate-900 dark:text-slate-100"
              >
                Browse by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a category below to explore available inventory or configure custom specifications.
              </p>
            </div>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-blue-400 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>Show All</span>
              </button>
            )}
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {/* CARD 1 — ASSEMBLED DESKTOP (PRESERVED, MINOR CLEANUP) */}
            <motion.div variants={cardVariants}>
              <Link to="/shop/assembled-desktop" className="category-card group">
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-[#F7F5F2] dark:bg-[#1A2B3C]/80 border border-[#E5E1DA] dark:border-slate-800 flex items-center justify-center p-2 mb-4 group-hover:scale-105 transition-transform duration-300">
                    <Cpu className="icon-brass" size={48} strokeWidth={1.75} />
                  </div>
                  <h3>Assembled Desktop</h3>
                  <p>Build a desktop suited to your budget and workload. Tailor-made workstation towers, gaming rigs, and office PCs.</p>
                  <ul>
                    <li>Customized to your budget</li>
                    <li>Component and warranty details in quote</li>
                    <li>Individual &amp; corporate enquiries welcome</li>
                  </ul>
                </div>
                <span className="card-arrow">View Desktops <ArrowRight size={16} /></span>
              </Link>
            </motion.div>

            {/* CARD 2 — REFURBISHED (DIRECT EXTERNAL LINK — NO BUTTON) */}
            <motion.div variants={cardVariants}>
              <a
                href="https://www.refurblaptops.in/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('refurbished_card_click', { url: 'https://www.refurblaptops.in/' })}
                className="category-card group"
              >
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-[#F7F5F2] dark:bg-[#1A2B3C]/80 border border-[#E5E1DA] dark:border-slate-800 flex items-center justify-center p-2 mb-4 group-hover:scale-105 transition-transform duration-300">
                    <Laptop className="icon-brass" size={48} strokeWidth={1.75} />
                  </div>
                  <h3>Refurbished</h3>
                  <p>Explore available refurbished systems with clearly stated condition and warranty information.</p>
                  <ul>
                    <li>ThinkPad, Latitude &amp; EliteBook fleets</li>
                    <li>Strict diagnostics &amp; verified condition</li>
                    <li>Warranty included &amp; prompt Bengaluru dispatch</li>
                  </ul>
                </div>
                <span className="card-arrow">
                  Explore Refurbished 
                  <ExternalLink size={14} className="ml-1 opacity-70" />
                </span>
              </a>
            </motion.div>

            {/* CARD 3 — IT ACCESSORIES (OPENS ACCESSORIES CATALOG VIEW) */}
            <motion.div variants={cardVariants}>
              <button
                type="button"
                onClick={() => {
                  trackEvent('accessories_modal_open', { source: 'category_card' });
                  setAccessoriesOpen(true);
                }}
                className="category-card group text-left w-full cursor-pointer"
              >
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-[#F7F5F2] dark:bg-[#1A2B3C]/80 border border-[#E5E1DA] dark:border-slate-800 flex items-center justify-center p-2 mb-4 group-hover:scale-105 transition-transform duration-300">
                    <Keyboard className="icon-brass" size={48} strokeWidth={1.75} />
                  </div>
                  <h3>IT Accessories</h3>
                  <p>Explore available accessories for work, study and everyday computing. Keyboards, mice, SSDs, RAM, and cables.</p>
                  <ul>
                    <li>NVMe M.2 &amp; 2.5&quot; SATA SSDs (256GB–2TB)</li>
                    <li>DDR4 &amp; DDR5 SODIMM / DIMM RAM</li>
                    <li>Keyboards, mice, chargers, hubs &amp; cables</li>
                  </ul>
                </div>
                <span className="card-arrow">View Accessories Catalog <ArrowRight size={16} /></span>
              </button>
            </motion.div>

            {/* CARD 4 — BRANDED LAPTOP/DESKTOP (DIRECT EXTERNAL LINK — NEW) */}
            <motion.div variants={cardVariants}>
              <a
                href="https://www.refurblaptops.in/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('branded_card_click', { url: 'https://www.refurblaptops.in/' })}
                className="category-card group"
              >
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-[#F7F5F2] dark:bg-[#1A2B3C]/80 border border-[#E5E1DA] dark:border-slate-800 flex items-center justify-center p-2 mb-4 group-hover:scale-105 transition-transform duration-300">
                    <Monitor className="icon-brass" size={48} strokeWidth={1.75} />
                  </div>
                  <h3>Branded Laptop/Desktop</h3>
                  <p>Top-brand professional laptops and desktops with warranty, GST invoice, and corporate procurement support.</p>
                  <ul>
                    <li>Dell, HP, Lenovo, Apple, ASUS &amp; more</li>
                    <li>Volume business quotations with GST tax credit</li>
                    <li>Manufacturer warranty &amp; local setup</li>
                  </ul>
                </div>
                <span className="card-arrow">
                  Explore Systems 
                  <ExternalLink size={14} className="ml-1 opacity-70" />
                </span>
              </a>
            </motion.div>
          </motion.div>
        </section>

        {/* CURATED FEATURED PRODUCTS & FILTERED INVENTORY */}
        <section
          ref={productsSectionRef}
          id="hardware-catalog-section"
          aria-labelledby="inventory-heading"
          className="space-y-5 pt-4 border-t border-slate-200/80 dark:border-slate-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-[#0059bb] dark:text-blue-400 uppercase tracking-widest block mb-1">
                HARDWARE INVENTORY
              </span>
              <h2
                id="inventory-heading"
                className="text-xl sm:text-2xl font-headline font-extrabold text-slate-900 dark:text-slate-100"
              >
                {selectedCategory === 'All' ? 'Curated Hardware Catalog' : selectedCategory}
              </h2>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{filteredProducts.length}</span> verified items
            </div>
          </div>

          {/* Category Filter Tabs with Item Count Badges */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleSelectCategory(cat)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-[#0059bb] text-white shadow-xs'
                      : 'bg-white dark:bg-[#111a2c] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search, Condition and Sort Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-[#111a2c] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-full sm:w-80">
              <SearchInput
                placeholder="Search products by model, brand, or specs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="size-3.5 text-slate-400" />
                <span>Condition:</span>
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value="All">All Conditions</option>
                  <option value="Brand New">Brand New</option>
                  <option value="Refurbished">Refurbished</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                >
                  <option value="featured">Featured Inventory</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category-specific helpful banners */}
          {selectedCategory === 'Refurbished' && (
            <div className="bg-gradient-to-r from-[#eff4ff] via-[#e5eeff] to-[#dce9ff] dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 border border-[#bfdbfe] dark:border-blue-900/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0 shadow-2xs">
                  <ExternalLink className="size-5" />
                </div>
                <div>
                  <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">
                    Ready-to-Ship Refurbished Business Laptops
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Explore certified commercial refurbished laptops with live inventory updates on RefurbLaptops.in.
                  </p>
                </div>
              </div>
              <a
                href="https://www.refurblaptops.in/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackShopClick('shop_refurbished_banner')}
                className="inline-flex items-center gap-1.5 bg-[#0059bb] hover:bg-[#004797] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs shrink-0 cursor-pointer"
              >
                <span>Visit RefurbLaptops.in</span>
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          )}

          {selectedCategory === 'Assembled Desktop' && (
            <div className="bg-gradient-to-r from-[#fff7ed] via-[#ffedd5] to-[#fef3c7] dark:from-slate-900 dark:via-orange-950/40 dark:to-slate-900 border border-[#fed7aa] dark:border-orange-900/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 text-[#cd4811] dark:text-orange-400 flex items-center justify-center shrink-0 shadow-2xs border border-[#fed7aa] dark:border-orange-900/60">
                  <Icon3D name="gpu" size={28} glow glowColor="#cd4811" alt="Custom PC Builder" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#cd4811] dark:text-orange-400 uppercase tracking-wider bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-[#fed7aa] dark:border-orange-900/60 inline-block mb-1">
                    CUSTOM RIG &amp; WORKSTATION BUILDER
                  </span>
                  <h4 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">
                    Build Your Custom Desktop Tailored to Your Workload
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Select your processor, graphics, memory, and storage specifications. Receive an itemized quotation with PDF delivery and 18% GST tax invoice.
                  </p>
                </div>
              </div>
              <Link
                to="/assembled-desktop-quote"
                className="inline-flex items-center gap-1.5 bg-[#cd4811] hover:bg-[#b03d0d] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs shrink-0 cursor-pointer"
              >
                <span>Configure Rig</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}

          {/* LOADING STATE */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-[#111a2c] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4 animate-pulse"
                >
                  <div className="flex justify-between items-center">
                    <div className="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  </div>
                  <div className="h-36 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
                  <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl mt-4" />
                </div>
              ))}
            </div>
          ) : fetchError ? (
            /* ERROR STATE */
            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-8 text-center space-y-3 max-w-xl mx-auto">
              <AlertCircle className="size-8 text-rose-600 dark:text-rose-400 mx-auto" />
              <h3 className="text-sm font-bold text-rose-950 dark:text-rose-200">
                Catalog Temporarily Unavailable
              </h3>
              <p className="text-xs text-rose-800 dark:text-rose-300">
                {fetchError}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={loadProducts}
                className="mt-2 text-xs"
              >
                Retry Loading Products
              </Button>
            </div>
          ) : filteredProducts.length > 0 ? (
            /* PRODUCT GRID */
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredProducts.map((p) => (
                <motion.div key={p.id} variants={cardVariants}>
                  <ProductCard
                    product={p}
                    onOpenEnquiry={handleOpenEnquiry}
                    showGstBreakdown={false}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            /* EMPTY STATE */
            <div className="bg-white dark:bg-[#111a2c] rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-slate-800 text-center space-y-4 max-w-xl mx-auto shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-blue-400 flex items-center justify-center mx-auto shadow-2xs">
                <ShoppingBag className="size-7" />
              </div>

              <h3 className="font-headline font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100">
                {selectedCategory === 'All'
                  ? 'No Products Found'
                  : `No Items Currently Listed in ${selectedCategory}`}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {searchQuery
                  ? `No hardware matched your search "${searchQuery}". Try clearing filters or submit a custom quotation enquiry.`
                  : `We are actively sourcing and configuring ${selectedCategory} for our Bengaluru clients. Contact our engineering desk to check warehouse inventory or request a custom quotation.`}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                {(selectedCategory !== 'All' || searchQuery) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setSelectedCondition('All');
                    }}
                    className="text-xs font-semibold"
                  >
                    Reset Filters
                  </Button>
                )}

                {selectedCategory === 'Assembled Desktop' && (
                  <Link
                    to="/assembled-desktop-quote"
                    className="inline-flex items-center gap-1.5 bg-[#cd4811] hover:bg-[#b03d0d] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <span>Configure Custom Desktop</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}

                <Button
                  variant="orange"
                  size="sm"
                  onClick={() => handleQuickEnquiry(`${selectedCategory} Procurement & Quotation`)}
                  className="text-xs font-semibold"
                >
                  Request Quote for {selectedCategory}
                </Button>

                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello IT Kingdom, I would like to inquire about availability and quotation for ${selectedCategory}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                  >
                    <MessageCircle className="size-3.5" />
                    <span>WhatsApp Desk</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* B2B CORPORATE BANNER */}
        <section aria-label="Corporate procurement" className="bg-[#1B2A3D] dark:bg-[#070b13] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-[#2C3E55]/60 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
              <Building2 className="size-6" />
            </div>
            <div>
              <h3 className="font-headline font-bold text-base sm:text-lg text-white">
                Procuring Systems or Bulk Hardware for Your Office?
              </h3>
              <p className="text-xs sm:text-sm text-[#c1c6d7] mt-0.5 max-w-xl">
                Request tailored corporate quotations for business desktops, workstations, network switches, and AMC coverage across Bengaluru.
              </p>
            </div>
          </div>
          <Link
            to="/corporate-b2b"
            className="inline-flex items-center gap-2 bg-[#cd4811] hover:bg-[#a73400] text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl transition-colors shrink-0 shadow-xs cursor-pointer active:scale-95"
          >
            <span>Request Corporate B2B Quote</span>
            <ArrowRight className="size-4" />
          </Link>
        </section>

        {/* HARDWARE QUOTATION & ENQUIRY FORM */}
        <section
          id="hardware-quote-form"
          aria-labelledby="consult-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2"
        >
          {/* Left Column: Consultation Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-[#111a2c] rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <span className="text-[#0059bb] dark:text-blue-400 text-[10px] font-bold tracking-widest uppercase block">
                CONSULT AN ENGINEER
              </span>
              <h3 id="consult-heading" className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100">
                Need Immediate Stock or Custom Specs?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Our Bengaluru hardware specialists assist with compatibility checks for SSDs, RAM memory timings, custom PC component combinations, or refurbished fleet availability.
              </p>

              <div className="space-y-3 pt-2">
                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      'Hi IT Kingdom, I would like to inquire about hardware availability, custom PC assembly, or laptop procurement.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('shop_quick_desk', 'direct')}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-5 py-3 rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                  >
                    <MessageCircle className="size-4" />
                    <span>Chat with Hardware Desk on WhatsApp</span>
                  </a>
                )}

                {settings.phone && (
                  <a
                    href={`tel:${settings.phone}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-5 py-3 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Phone className="size-4 text-[#0059bb] dark:text-blue-400" />
                    <span>Call Support: {settings.phone}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Direct Commercial Inquiry Form */}
          <div className="lg:col-span-7 bg-white dark:bg-[#111a2c] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div>
              <span className="text-[#cd4811] dark:text-orange-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
                DIRECT COMMERCIAL INQUIRY
              </span>
              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                Request a Hardware Quote or Device Availability
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tell us what systems, accessories, or custom PC builds you need. Our team responds with an itemized specification quotation.
              </p>
            </div>

            {enqSubmitted ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-2xl text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="size-5" />
                </div>
                <h4 className="font-headline font-bold text-sm text-emerald-950 dark:text-emerald-200">Inquiry Received</h4>
                {enqRef && (
                  <div className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                    Reference Code: {enqRef}
                  </div>
                )}
                <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed max-w-md mx-auto">
                  Thank you! Our commercial team will review your requirements and reach out to {enqPhone} promptly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitEnquiry} className="space-y-3.5">
                <input
                  type="text"
                  name="website"
                  value={enqWebsite}
                  onChange={(e) => setEnqWebsite(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {enqError && (
                  <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs rounded-xl">
                    {enqError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Sharma"
                      value={enqName}
                      onChange={(e) => setEnqName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit Indian Mobile"
                      value={enqPhone}
                      onChange={(e) => setEnqPhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="For quotation delivery"
                      value={enqEmail}
                      onChange={(e) => setEnqEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Company Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="For B2B 18% GST Invoicing"
                      value={enqCompany}
                      onChange={(e) => setEnqCompany(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Requirements &amp; Preferred Components *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe needed systems, quantities, processor or graphics preferences, or specific accessory models..."
                    value={enqMessage}
                    onChange={(e) => setEnqMessage(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Official 18% GST tax invoices issued for all hardware orders.
                  </p>
                  <Button
                    type="submit"
                    variant="orange"
                    size="default"
                    disabled={isSubmittingEnq}
                    className="text-xs font-semibold cursor-pointer shrink-0"
                  >
                    {isSubmittingEnq ? 'Submitting...' : 'Submit Quote Request'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Product Lead Inquiry Modal */}
        <Dialog
          isOpen={Boolean(enquiryProduct)}
          onClose={handleCloseEnquiry}
          maxWidth="lg"
        >
          {enquiryProduct && (
            <>
              <DialogHeader
                theme="navy"
                title={`Product Inquiry: ${enquiryProduct.name}`}
                icon={<ShoppingBag className="size-5" />}
                onClose={handleCloseEnquiry}
              />

              <div className="p-6 overflow-y-auto">
                {enqSubmitted ? (
                  <div className="text-center py-6 space-y-3">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="size-7" />
                    </div>
                    <h4 className="font-headline font-bold text-base text-[#0b1c30]">Inquiry Dispatched!</h4>
                    {enqRef && (
                      <div className="text-xs font-mono font-bold text-emerald-800">
                        Reference Number: {enqRef}
                      </div>
                    )}
                    <p className="text-xs text-[#414754]">
                      Our hardware procurement team will contact {enqPhone} regarding availability, bulk discounts, and quotation for {enquiryProduct.name}.
                    </p>
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                      <a
                        href={getWhatsAppFallbackUrl(
                          settings.whatsapp,
                          `Hi IT Kingdom, I have inquired about ${enquiryProduct.name} with reference ${enqRef}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackWhatsAppClick('shop_enquiry_success', enqRef)}
                        className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                      >
                        <MessageCircle className="size-4" />
                        <span>Chat on WhatsApp</span>
                      </a>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCloseEnquiry}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitEnquiry} className="space-y-3.5">
                    <input
                      type="text"
                      name="website"
                      value={enqWebsite}
                      onChange={(e) => setEnqWebsite(e.target.value)}
                      style={{ display: 'none' }}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    {enqError && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                        {enqError}
                      </div>
                    )}

                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      <div className="font-bold text-slate-900 dark:text-slate-100">{enquiryProduct.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Category: {enquiryProduct.category} · Condition: {enquiryProduct.condition} · Warranty: {enquiryProduct.warranty}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={enqName}
                          onChange={(e) => setEnqName(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="10-digit Indian Mobile"
                          value={enqPhone}
                          onChange={(e) => setEnqPhone(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Email (Optional)
                        </label>
                        <input
                          type="email"
                          placeholder="For written quote"
                          value={enqEmail}
                          onChange={(e) => setEnqEmail(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Company Name (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="For GST invoicing"
                          value={enqCompany}
                          onChange={(e) => setEnqCompany(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Specific Requirements / Quantity
                      </label>
                      <textarea
                        rows={2}
                        value={enqMessage}
                        onChange={(e) => setEnqMessage(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0059bb]/30"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleCloseEnquiry}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="orange"
                        size="default"
                        disabled={isSubmittingEnq}
                        className="text-xs font-semibold cursor-pointer"
                      >
                        {isSubmittingEnq ? 'Sending...' : 'Request Quote'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </Dialog>

        {/* FULL SCREEN ACCESSORIES MODAL DRAWER */}
        <AnimatePresence>
          {accessoriesOpen && (
            <AccessoriesModal onClose={() => setAccessoriesOpen(false)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
