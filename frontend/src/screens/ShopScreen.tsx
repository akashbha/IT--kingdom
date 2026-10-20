import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { ProductItem } from '../types';
import { SEO } from '../components/SEO';
import {
  fetchProducts,
  SheetProduct,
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
  trackQuoteRequestSubmit,
} from '../lib/analytics';
import { useSettings } from '../context/SettingsContext';
import { SearchInput } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogHeader } from '../components/ui/dialog';
import { TextEffect } from '../components/ui/text-effect';
import { ProductCard } from '../components/common/ProductCard';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { AnimatedGroup } from '../components/ui/animated-group';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Receipt, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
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
  const [products, setProducts] = useState<ProductItem[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : []
  );
  const [isLoading, setIsLoading] = useState(
    !(initialProducts && initialProducts.length > 0)
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showGstBreakdown, setShowGstBreakdown] = useState(true);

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

  // Fetch products from Google Sheet backend (?action=products), with fallback to local mockData
  useEffect(() => {
    let isMounted = true;

    const mapSheetToProduct = (sp: SheetProduct, idx: number): ProductItem => ({
      id: sp.code || `sp-${idx}`,
      name: sp.name,
      category: sp.category || 'Hardware',
      brand: sp.category || 'IT Kingdom',
      price: Number(sp.price) || 0,
      mrp: Number(sp.price) || 0,
      condition: 'Brand New',
      warranty: '',
      inStock: true,
      hubLocation: 'Bengaluru Central',
      specs: sp.description ? [sp.description] : [],
      gstRate: 18,
      icon: 'inventory_2',
      image: sp.image,
    });

    const loadProducts = async () => {
      try {
        if (initialProducts && initialProducts.length > 0) {
          if (isMounted) {
            setProducts(initialProducts);
            setIsLoading(false);
          }
          return;
        }

        if (isSheetConnected()) {
          try {
            const sheetData = await fetchProducts();
            if (isMounted && Array.isArray(sheetData) && sheetData.length > 0) {
              setProducts(sheetData.map(mapSheetToProduct));
              setIsLoading(false);
              return;
            }
          } catch (err) {
            console.warn('Sheet backend query failed:', err);
          }
        }

        if (isMounted) {
          if (import.meta.env.DEV) {
            try {
              const devMock = await import('../data/mockData');
              if (isMounted) setProducts(devMock.PRODUCTS_DATA);
            } catch {
              if (isMounted) setProducts([]);
            }
          } else {
            setProducts([]);
          }
          setIsLoading(false);
        }
      } finally {
        if (typeof window !== 'undefined') {
          (window as any).__PRERENDER_READY__ = true;
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [initialProducts]);

  // Dynamically derive categories from products
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

  const filteredProducts = products
    .filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesCond =
        selectedCondition === 'All' ||
        (selectedCondition === 'Brand New' && p.condition === 'Brand New') ||
        (selectedCondition === 'Refurbished' && p.condition.includes('Refurbished'));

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
      const priceA = Number(a.price) || 0;
      const priceB = Number(b.price) || 0;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      return 0;
    });

  const handleOpenEnquiry = (prod: ProductItem) => {
    trackProductInteraction('enquire', prod.name, prod.price, prod.category);
    setEnquiryProduct(prod);
    setEnqSubmitted(false);
    setEnqError('');
    setEnqMessage(`Inquiring about availability, GST pricing and bulk procurement for: ${prod.name}`);
  };

  const handleCloseEnquiry = () => {
    setEnquiryProduct(null);
    setEnqSubmitted(false);
    setEnqError('');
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
      ? `Product Inquiry: ${enquiryProduct.name} (Code: ${enquiryProduct.id}, Price: ₹${enquiryProduct.price}). Brand: ${enquiryProduct.brand}. Hub: ${enquiryProduct.hubLocation}. Note: ${enqMessage}`
      : `Hardware Procurement Inquiry: ${enqMessage || 'Commercial IT hardware quote request'}`;

    try {
      if (isSheetConnected()) {
        const res = await submitLead({
          kind: 'lead',
          source: enquiryProduct ? 'product' : 'shop_page_quote',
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

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="IT Hardware & Computers in Bengaluru | IT Kingdom"
        description="Browse laptops, computers, network switches, and accessories from IT Kingdom in Bengaluru. Request commercial quotes or visit our sales store."
        canonicalPath="/shop"
        schema={shopBreadcrumbSchema}
        manualPrerenderReady={true}
      />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
        {/* When Sheet has zero active products: render short page with sales store link & quote form */}
        {isLoading ? (
          <div className="text-center py-20 space-y-3">
            <div className="w-10 h-10 border-4 border-blue-500/20 border-t-[#0059bb] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-[#414754]">Loading live hardware repository...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="space-y-8 max-w-3xl">
            {/* Header Lockup */}
            <div className="space-y-3">
              <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block">
                BENGALURU IT HARDWARE
              </span>
              <TextEffect
                as="h1"
                preset="blur"
                per="word"
                className="font-headline font-extrabold text-3xl md:text-5xl text-[#0b1c30] tracking-tight leading-tight"
              >
                IT Hardware &amp; Computers in Bengaluru
              </TextEffect>
              <p className="text-sm md:text-base text-[#414754] font-normal leading-relaxed">
                Looking for tested laptops, desktop computers, or commercial IT hardware? Our sales store is available at{' '}
                <a
                  href={buildShopUrl('/', 'shop_page') || 'https://www.refurblaptops.in'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackShopClick('shop_page')}
                  className="text-[#0059bb] font-bold underline hover:text-[#004797] inline-flex items-center gap-1"
                >
                  <span>RefurbLaptops.in</span>
                  <ArrowRight className="size-3.5 inline" />
                </a>
                . You can explore systems directly online, or request a custom hardware quotation using the enquiry form below.
              </p>
            </div>

            {/* Action Buttons: Store link and WhatsApp */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={buildShopUrl('/', 'shop_page') || 'https://www.refurblaptops.in'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackShopClick('shop_page')}
                className="inline-flex items-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <span>Visit RefurbLaptops.in Sales Store</span>
                <ArrowRight className="size-4" />
              </a>

              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    'Hi IT Kingdom, I would like to inquire about hardware availability and quotations.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                >
                  <span>WhatsApp Hardware Desk</span>
                </a>
              )}
            </div>

            {/* Embedded Direct Hardware Quotation Form */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-5">
              <div>
                <span className="text-[#cd4811] text-[10px] font-bold tracking-widest uppercase block mb-1">
                  DIRECT COMMERCIAL INQUIRY
                </span>
                <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                  Request a Hardware Quote or Device Availability
                </h3>
                <p className="text-xs text-[#717786] mt-0.5">
                  Tell us what systems or IT components you are looking for, and our team will get back to you with pricing and availability.
                </p>
              </div>

              {enqSubmitted ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <h4 className="font-headline font-bold text-sm text-emerald-950">Inquiry Received</h4>
                  <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                    Thank you! Your reference code is <strong className="font-mono">{enqRef}</strong>. Our commercial team will review your requirements and reach out.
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
                  />

                  {enqError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
                      {enqError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Your full name"
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit phone number"
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Email Address</label>
                      <input
                        type="email"
                        placeholder="name@company.com"
                        value={enqEmail}
                        onChange={(e) => setEnqEmail(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Company / Organization</label>
                      <input
                        type="text"
                        placeholder="Company name (optional)"
                        value={enqCompany}
                        onChange={(e) => setEnqCompany(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Hardware Requirements / Message</label>
                    <textarea
                      rows={3}
                      placeholder="Specify laptop models, desktop specifications, monitors, quantity, or questions..."
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                    />
                  </div>

                  <div className="pt-1">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={isSubmittingEnq}
                      className="w-full sm:w-auto"
                    >
                      Submit Quote Request
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* When products exist: render full catalog */
          <>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-3xl">
                <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block mb-1">
                  BENGALURU IT HARDWARE CATALOG
                </span>
                <TextEffect
                  as="h1"
                  preset="blur"
                  per="word"
                  className="font-headline font-extrabold text-3xl md:text-5xl text-[#0b1c30] tracking-tight leading-tight"
                >
                  IT Hardware &amp; Computers in Bengaluru
                </TextEffect>
                <p className="text-sm md:text-base text-[#414754] mt-2 font-normal leading-relaxed">
                  Browse commercial hardware, workstations, desktop computers, and networking components in Bengaluru.
                </p>
              </div>
            </div>

            {/* Corporate Purchasing Pathway Banner */}
            <div className="bg-gradient-to-r from-[#213145] via-[#162744] to-[#0059bb] text-white rounded-2xl p-5 sm:p-6 shadow-md border border-[#314865] flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-[#ffdbd0]">
                  <Building2 className="size-5" />
                </div>
                <div>
                  <h3 className="font-headline font-bold text-sm sm:text-base text-white">
                    Procuring Systems or Hardware for Your Office?
                  </h3>
                  <p className="text-xs text-[#c1c6d7] mt-0.5">
                    Request tailored quotations for office computers, servers, networking hardware, and bulk workstation requirements.
                  </p>
                </div>
              </div>
              <Link
                to="/corporate-b2b"
                className="inline-flex items-center gap-2 bg-[#cd4811] hover:bg-[#a73400] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shrink-0 shadow-xs"
              >
                <span>Request Corporate B2B Quote</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {/* Category Filter Tabs */}
            {categories.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-[#0059bb] text-white shadow-xs'
                        : 'bg-white text-[#414754] border border-[#e5eeff] hover:bg-[#eff4ff]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Search, Condition and Sort Toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#e5eeff] shadow-xs">
              <div className="w-full sm:w-80">
                <SearchInput
                  placeholder="Search products by model, brand or specs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClear={() => setSearchQuery('')}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end text-xs text-[#414754]">
                <div className="flex items-center gap-1.5">
                  <span>Condition:</span>
                  <select
                    value={selectedCondition}
                    onChange={(e) => setSelectedCondition(e.target.value)}
                    className="bg-[#eff4ff] border border-[#dce9ff] rounded-lg px-2.5 py-1.5 text-xs text-[#0b1c30] focus:outline-none"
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
                    className="bg-[#eff4ff] border border-[#dce9ff] rounded-lg px-2.5 py-1.5 text-xs text-[#0b1c30] focus:outline-none"
                  >
                    <option value="featured">Featured Inventory</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>

                <span className="text-[#c1c6d7]">·</span>
                <span className="font-mono font-bold text-[#0059bb]">{filteredProducts.length} items</span>
              </div>
            </div>

            {/* Reusable ProductCard Grid */}
            <AnimatedGroup preset="blur-slide" stagger={0.04} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpenEnquiry={handleOpenEnquiry}
                  showGstBreakdown={false}
                />
              ))}
            </AnimatedGroup>
          </>
        )}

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
                icon={<span className="material-symbols-outlined text-[20px]">shopping_bag</span>}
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
                      Our hardware procurement team will contact {enqPhone} regarding availability, bulk discounts, and GST quotation for {enquiryProduct.name}.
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
                        <span className="material-symbols-outlined text-[16px]">chat</span>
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
                    {/* Honeypot field */}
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

                    <AnimatePresence>
                      {enqError && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: 'auto' }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1">
                            <div className="font-bold flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[16px] text-rose-600">error</span>
                              <span>{enqError}</span>
                            </div>
                            {settings.whatsapp && (
                              <a
                                href={getWhatsAppFallbackUrl(
                                  settings.whatsapp,
                                  `Hi IT Kingdom, I have an inquiry for ${enquiryProduct.name}: ${enqError}`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#25D366] font-bold hover:underline"
                              >
                                <span>Ask on WhatsApp ({settings.whatsapp}) →</span>
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Your Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={enqName}
                          onChange={(e) => setEnqName(e.target.value)}
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                          Phone Number * (10-digit)
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="98450 12345"
                          value={enqPhone}
                          onChange={(e) => setEnqPhone(e.target.value)}
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                          Email (Optional)
                        </label>
                        <input
                          type="email"
                          placeholder="name@company.com"
                          value={enqEmail}
                          onChange={(e) => setEnqEmail(e.target.value)}
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">
                          Company Name (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Company Ltd"
                          value={enqCompany}
                          onChange={(e) => setEnqCompany(e.target.value)}
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Inquiry Details</label>
                      <textarea
                        rows={2}
                        value={enqMessage}
                        onChange={(e) => setEnqMessage(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#0b1c30] focus:outline-none focus:ring-2 focus:ring-[#0059bb]"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCloseEnquiry}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isSubmittingEnq}
                        className="shadow-xs"
                      >
                        Submit Hardware Inquiry
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </Dialog>

        {/* Pre-footer Call to Action */}
        <ContactCTASection
          onOpenBooking={onOpenBooking || (() => window.location.assign('/contact'))}
          onNavigate={(screen) => window.location.assign(`/${screen}`)}
        />
      </div>
    </div>
  );
};
