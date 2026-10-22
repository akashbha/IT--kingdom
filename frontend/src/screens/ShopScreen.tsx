import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ProductItem } from '../types';
import { SEO } from '../components/SEO';
import { resolveProductIcon, mapSheetToProduct, APPROVED_SHOP_CATEGORIES, matchProductCategory } from '../lib/productUtils';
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
import { Icon } from '../components/ui/Icon';
import { ProductCard } from '../components/common/ProductCard';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { AnimatedGroup } from '../components/ui/animated-group';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, Receipt, ArrowRight, ShieldCheck, CheckCircle2, ShoppingBag, MessageCircle, AlertCircle, ExternalLink } from 'lucide-react';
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
  const [products, setProducts] = useState<ProductItem[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : []
  );
  const [isLoading, setIsLoading] = useState(
    !(initialProducts && initialProducts.length > 0)
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCategory = searchParams.get('category');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    queryCategory || initialCategory || 'All'
  );
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showGstBreakdown, setShowGstBreakdown] = useState(true);

  useEffect(() => {
    if (queryCategory) {
      setSelectedCategory(queryCategory);
    } else if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [queryCategory, initialCategory]);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      const next = new URLSearchParams(searchParams);
      next.delete('category');
      setSearchParams(next, { replace: true });
    } else {
      const next = new URLSearchParams(searchParams);
      next.set('category', cat);
      setSearchParams(next, { replace: true });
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

  // Fetch products from Google Sheet backend (?action=products), with fallback to local mockData
  useEffect(() => {
    let isMounted = true;

    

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
              setProducts(sheetData.map((sp, idx) => mapSheetToProduct(sp, idx)));
              setIsLoading(false);
              return;
            }
          } catch (err) {
            console.warn('Sheet backend query failed:', err);
          }
        }

        if (isMounted) {
          setProducts([]);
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

  // Show the four client-approved primary categories in exact order
  const categories = ['All', ...APPROVED_SHOP_CATEGORIES];

  const filteredProducts = products
    .filter((p) => {
      const matchesCat = matchProductCategory(p, selectedCategory);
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

  const handleQuickEnquiry = (topic: string) => {
    setEnqMessage(`Inquiry regarding ${topic}: Please provide availability, configuration options, and pricing.`);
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
      ? `Product Inquiry: ${enquiryProduct.name} (Code: ${enquiryProduct.id}, Price: ₹${enquiryProduct.price}). Brand: ${enquiryProduct.brand}. Hub: ${enquiryProduct.hubLocation}. Note: ${enqMessage}`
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
          <div className="space-y-10">
            {/* Header Lockup */}
            <div className="max-w-3xl space-y-3">
              <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block">
                BENGALURU IT HARDWARE &amp; SYSTEMS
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
                Source commercial hardware through our three dedicated pathways: commercial laptops on RefurbLaptops.in, component upgrades &amp; accessories, and custom desktop workstations assembled to your exact specifications across Bengaluru.
              </p>
            </div>

            {/* Trust / Billing Ribbon */}
            <div className="w-full bg-[#dce9ff] text-[#001c37] p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs border border-[#c4dcff]">
              <div className="flex items-center gap-2.5">
                <Icon3D name="invoice" size={24} interactive={false} alt="GST Invoicing" />
                <span className="text-xs sm:text-sm font-bold">100% Official GST Tax Invoices (18% ITC)</span>
              </div>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
              <div className="flex items-center gap-2.5">
                <Icon3D name="delivery" size={24} interactive={false} alt="Bengaluru Dispatch" />
                <span className="text-xs sm:text-sm font-bold">Bengaluru Service &amp; Delivery</span>
              </div>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#c1c6d7]" />
              <div className="flex items-center gap-2.5">
                <Icon3D name="tools" size={24} interactive={false} alt="Hardware Support" />
                <span className="text-xs sm:text-sm font-bold">Tested Components &amp; Clear Invoicing</span>
              </div>
            </div>

            {/* FOUR APPROVED SHOP CATEGORIES GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* CATEGORY 1: ASSEMBLED DESKTOP */}
              <div className="bg-gradient-to-b from-[#fffbf5] to-white rounded-3xl p-6 border border-[#fed7aa] shadow-xs hover:shadow-lg hover:border-[#cd4811]/50 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] border border-[#fed7aa] flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                      <Icon3D name="gpu" size={38} glow glowColor="#cd4811" alt="Assembled Desktop" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-orange-50 text-[#cd4811] border-none font-bold text-[10px]">
                      CUSTOM RIGS
                    </Badge>
                  </div>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#cd4811] transition-colors mb-2">
                    1. Assembled Desktop
                  </h2>
                  <p className="text-xs text-[#414754] leading-relaxed mb-4">
                    Tailor-made workstation towers and custom PC assemblies matched for CAD, 3D modeling, coding, and office workloads.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-[#fef3c7] text-xs text-[#314865]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#cd4811] shrink-0" />
                      <span>Custom CPU, GPU &amp; Tier-1 PSU matching</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#cd4811] shrink-0" />
                      <span>Thermal stress testing &amp; clean wiring</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#cd4811] shrink-0" />
                      <span>Official 18% GST tax invoicing for businesses</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickEnquiry('Assembled Desktop Custom Workstation Specification')}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#cd4811] hover:bg-[#b03d0d] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs group-hover:shadow-md cursor-pointer"
                >
                  <span>Configure Desktop</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>

              {/* CATEGORY 2: REFURBISHED */}
              <div className="bg-gradient-to-b from-[#f8faff] to-white rounded-3xl p-6 border border-[#c4dcff] shadow-xs hover:shadow-lg hover:border-[#0059bb]/50 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#eff4ff] to-[#dce9ff] border border-[#bfdbfe] flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                      <Icon3D name="laptop" size={38} glow alt="Refurbished Hardware" />
                    </div>
                    <Badge variant="navy" size="sm" className="font-bold text-[10px]">
                      CERTIFIED
                    </Badge>
                  </div>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#0059bb] transition-colors mb-2">
                    2. Refurbished
                  </h2>
                  <p className="text-xs text-[#414754] leading-relaxed mb-4">
                    Tested commercial business laptops and corporate fleet systems backed by thorough diagnostic inspection.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-[#edf2f7] text-xs text-[#314865]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>ThinkPad, Latitude, EliteBook fleets</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>Clean diagnostics, OS installation &amp; test logs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>GST invoices &amp; prompt Bengaluru delivery</span>
                    </div>
                  </div>
                </div>

                <a
                  href={buildShopUrl('/', 'shop_page') || 'https://www.refurblaptops.in'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackShopClick('shop_refurbished')}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs group-hover:shadow-md cursor-pointer"
                >
                  <span>Browse Refurbished Stock</span>
                  <ArrowRight className="size-4" />
                </a>
              </div>

              {/* CATEGORY 3: IT ACCESSORIES */}
              <div className="bg-gradient-to-b from-[#f8faff] to-white rounded-3xl p-6 border border-[#e5eeff] shadow-xs hover:shadow-lg hover:border-[#0059bb]/50 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#eff4ff] to-[#dce9ff] border border-[#bfdbfe] flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                      <Icon3D name="ssd" size={38} glow alt="IT Accessories" />
                    </div>
                    <Badge variant="surface" size="sm" className="bg-blue-50 text-[#0059bb] border-none font-bold text-[10px]">
                      SPARES
                    </Badge>
                  </div>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#0059bb] transition-colors mb-2">
                    3. IT Accessories
                  </h2>
                  <p className="text-xs text-[#414754] leading-relaxed mb-4">
                    High-speed NVMe storage, RAM memory modules, laptop chargers, keyboards, and internal repair spares.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-[#edf2f7] text-xs text-[#314865]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                      <span>NVMe M.2 &amp; 2.5&quot; SATA SSDs (256GB–2TB)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                      <span>DDR4 &amp; DDR5 SODIMM/DIMM memory</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                      <span>Type-C adapters, hubs, chargers &amp; cables</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/shop/accessories"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs group-hover:shadow-md cursor-pointer"
                >
                  <span>Explore Accessories</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              {/* CATEGORY 4: BRANDED LAPTOP/DESKTOP */}
              <div className="bg-gradient-to-b from-[#f8faff] to-white rounded-3xl p-6 border border-[#e5eeff] shadow-xs hover:shadow-lg hover:border-[#0059bb]/50 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#eff4ff] to-[#dce9ff] border border-[#bfdbfe] flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                      <Icon3D name="desktop" size={38} glow alt="Branded Laptop/Desktop" />
                    </div>
                    <Badge variant="navy" size="sm" className="font-bold text-[10px]">
                      OEM BRANDED
                    </Badge>
                  </div>
                  <h2 className="font-headline font-bold text-lg text-[#0b1c30] group-hover:text-[#0059bb] transition-colors mb-2">
                    4. Branded Laptop/Desktop
                  </h2>
                  <p className="text-xs text-[#414754] leading-relaxed mb-4">
                    Brand new and commercial Dell, HP, Lenovo, ASUS, and Acer systems for homes and growing enterprise teams.
                  </p>

                  <div className="space-y-2 mb-6 pt-3 border-t border-[#edf2f7] text-xs text-[#314865]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>Commercial Dell, HP, Lenovo &amp; ASUS lineups</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>Volume corporate pricing with GST tax credit</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-[#0059bb] shrink-0" />
                      <span>Manufacturer warranty &amp; local IT setup</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickEnquiry('Branded Laptop / Desktop Procurement Quote')}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0059bb] hover:bg-[#004797] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs group-hover:shadow-md cursor-pointer"
                >
                  <span>Request Branded Quote</span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </div>

            {/* QUOTATION & ENQUIRY SECTION */}
            <div id="hardware-quote-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
              {/* Left Column: Direct Consultation and WhatsApp Desk */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#e5eeff] shadow-xs space-y-4">
                  <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block">
                    CONSULT AN ENGINEER
                  </span>
                  <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
                    Need Immediate Stock or Custom Specs?
                  </h3>
                  <p className="text-xs text-[#414754] leading-relaxed">
                    Our Bengaluru hardware specialists can assist you with compatibility checks for SSDs, RAM timings, custom PC component combinations, or refurbished fleet availability.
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

                    <a
                      href={buildShopUrl('/', 'shop_page') || 'https://www.refurblaptops.in'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackShopClick('shop_sidebar')}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#f8faff] hover:bg-[#eff4ff] text-[#0059bb] border border-[#bfdbfe] px-5 py-3 rounded-xl text-xs font-bold transition-colors"
                    >
                      <ExternalLink className="size-4" />
                      <span>Browse RefurbLaptops.in Online Inventory</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Embedded Direct Hardware Quotation Form */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e5eeff] shadow-xs space-y-5">
                <div>
                  <span className="text-[#cd4811] text-[10px] font-bold tracking-widest uppercase block mb-1">
                    DIRECT COMMERCIAL INQUIRY
                  </span>
                  <h3 className="font-headline font-bold text-lg text-[#0b1c30]">
                    Request a Hardware Quote or Device Availability
                  </h3>
                  <p className="text-xs text-[#717786] mt-0.5">
                    Tell us what systems, accessories, or custom PC builds you need. Our team responds with itemized pricing.
                  </p>
                </div>

                {enqSubmitted ? (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="size-5" />
                    </div>
                    <h4 className="font-headline font-bold text-sm text-emerald-950">Inquiry Received</h4>
                    <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                      Thank you! Your reference code is <strong className="font-mono">{enqRef}</strong>. Our commercial team will review your requirements and reach out promptly.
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
                        placeholder="Specify laptop models, SSD/RAM specs, custom PC budget & use-case, or accessories needed..."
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
                        className="w-full sm:w-auto font-bold"
                      >
                        Submit Quote Request
                      </Button>
                    </div>
                  </form>
                )}
              </div>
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
                    onClick={() => handleSelectCategory(cat)}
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

            {/* Reusable ProductCard Grid or Empty Category State */}
            {filteredProducts.length > 0 ? (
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
            ) : (
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#dce9ff] text-center space-y-4 max-w-xl mx-auto shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto shadow-2xs">
                  <Icon3D name="inventory" size={32} interactive={false} alt="Inventory Enquiry" />
                </div>
                <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
                  {selectedCategory === 'All' ? 'No Hardware Found' : `${selectedCategory} Inventory & Procurement`}
                </h3>
                <p className="text-xs sm:text-sm text-[#414754] leading-relaxed">
                  We are actively sourcing and configuring {selectedCategory === 'All' ? 'products' : selectedCategory} for clients across Bengaluru. Contact our team to check warehouse availability or request custom procurement.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
                    variant="orange"
                    size="default"
                    onClick={() => handleQuickEnquiry(`${selectedCategory} Procurement & Quotation`)}
                  >
                    Request Quote for {selectedCategory}
                  </Button>
                  {settings.whatsapp && (
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                        `Hi IT Kingdom, I would like to inquire about availability and pricing for ${selectedCategory}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#25D366] text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors shadow-xs"
                    >
                      <MessageCircle className="size-4" />
                      <span>Inquire on WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            )}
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
                              <AlertCircle className="size-4 text-rose-600 shrink-0" />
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
