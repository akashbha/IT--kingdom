import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ProductItem } from '../types';
import { SEO } from '../components/SEO';
import { resolveProductIcon, mapSheetToProduct } from '../lib/productUtils';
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
} from '../lib/analytics';
import { useSettings } from '../context/SettingsContext';
import { SearchInput } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogHeader } from '../components/ui/dialog';
import { Icon } from '../components/ui/Icon';
import { ProductCard } from '../components/common/ProductCard';
import { Icon3D } from '../components/icons3d';
import {
  HardDrive,
  Cpu,
  Layers,
  ChevronRight,
  Filter,
  X,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Send,
  Phone,
  ArrowRight,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export interface AccessoryCategoryInfo {
  id: string;
  name: string;
  shortLabel: string;
  iconName: string;
  icon3dName?: string;
  description: string;
  examples: string[];
  keywords: string[];
}

export const ACCESSORY_CATEGORIES: AccessoryCategoryInfo[] = [
  {
    id: 'ssd',
    name: 'Solid-State Drives (SSDs)',
    shortLabel: 'SSDs',
    iconName: 'hard_drive',
    icon3dName: 'ssd',
    description: 'High-speed storage upgrades for laptops, workstations and PCs',
    examples: ['2.5" SATA SSD', 'M.2 SATA', 'NVMe PCIe Gen 3/Gen 4', '256GB / 512GB / 1TB / 2TB'],
    keywords: ['ssd', 'nvme', 'm.2', 'sata', 'solid state', 'crucial', 'samsung', 'kingston', 'wd green', 'wd blue', 'wd black'],
  },
  {
    id: 'ram',
    name: 'RAM (Memory)',
    shortLabel: 'RAM',
    iconName: 'memory',
    icon3dName: 'ram',
    description: 'DDR4 and DDR5 memory modules for laptop and desktop responsiveness',
    examples: ['DDR4 Laptop SODIMM', 'DDR4 Desktop DIMM', 'DDR5 4800/5600MHz', '8GB / 16GB / 32GB'],
    keywords: ['ram', 'memory', 'ddr4', 'ddr5', 'sodimm', 'dimm', '3200mhz', 'crucial', 'kingston', 'fury', 'corsair'],
  },
  {
    id: 'pen-drives',
    name: 'Pen Drives & Flash Storage',
    shortLabel: 'Pen Drives',
    iconName: 'inventory_2',
    icon3dName: 'storage',
    description: 'High-speed USB flash storage for mobile data, documents and media',
    examples: ['USB 3.2 Gen 1 Type-A', 'Dual Type-A + Type-C OTG', 'High-Speed Metal Casing', '32GB to 256GB'],
    keywords: ['pen drive', 'usb', 'flash drive', 'pendrive', 'thumb drive', 'otg', 'type-c usb', 'sandisk', 'hp'],
  },
  {
    id: 'hard-drives',
    name: 'Hard Drives & External Storage',
    shortLabel: 'Hard Drives',
    iconName: 'hard_drive',
    icon3dName: 'hard_drive',
    description: 'High-capacity storage drives for backup archives and workstations',
    examples: ['2.5" Laptop HDD', '3.5" Desktop SATA Drive', 'Surveillance & NAS HDD', 'External Portable Drives'],
    keywords: ['hard drive', 'hdd', 'external hdd', 'seagate', 'wd blue', 'toshiba', 'surveillance drive'],
  },
  {
    id: 'keyboards-mice',
    name: 'Keyboards & Mice',
    shortLabel: 'Keyboards & Mice',
    iconName: 'keyboard',
    icon3dName: 'keyboard',
    description: 'Ergonomic, wireless and wired input peripherals for productivity',
    examples: ['Wireless Combo Kits', 'Mechanical Typing Keyboards', 'Silent Optical Mice', 'Full-size Office Layouts'],
    keywords: ['keyboard', 'mouse', 'mice', 'combo', 'wireless keyboard', 'mechanical', 'logitech', 'dell keyboard', 'hp keyboard'],
  },
  {
    id: 'chargers-adapters',
    name: 'Laptop Chargers & Power Adapters',
    shortLabel: 'Chargers & Adapters',
    iconName: 'battery_charging_full',
    icon3dName: 'battery',
    description: 'OEM-grade power supplies, barrel pin adapters and GaN fast chargers',
    examples: ['Type-C 65W/100W GaN', 'Dell/HP/Lenovo Barrel Pin', 'Acer/ASUS Slim Chargers', 'Heavy-Duty Power Cords'],
    keywords: ['charger', 'adapter', 'power adapter', '65w', '45w', '90w', 'type-c charger', 'power supply', 'barrel pin'],
  },
  {
    id: 'cables-hubs',
    name: 'Cables, Hubs & Converters',
    shortLabel: 'Cables & Hubs',
    iconName: 'cable',
    icon3dName: 'cable',
    description: 'Display cables, multi-port USB-C hubs and display converters',
    examples: ['Type-C Multiport Hubs', 'HDMI 2.1 & 4K DisplayPort', 'Cat6 Gigabit Ethernet', 'VGA/HDMI Converters'],
    keywords: ['cable', 'hub', 'hdmi', 'displayport', 'converter', 'dongle', 'type-c hub', 'cat6', 'ethernet cable'],
  },
  {
    id: 'batteries-cooling',
    name: 'Laptop Batteries & Cooling Fans',
    shortLabel: 'Batteries & Fans',
    iconName: 'mode_fan',
    icon3dName: 'fan',
    description: 'Internal replacement components for laptop thermal health and battery life',
    examples: ['Original Grade Batteries', 'CPU/GPU Thermal Fans', 'Heat Sink Modules', 'DC Power Jack Cables'],
    keywords: ['battery', 'fan', 'cooling fan', 'heatsink', 'thermal', 'laptop battery', 'replacement battery'],
  },
  {
    id: 'motherboards-components',
    name: 'Motherboards & Components',
    shortLabel: 'Motherboards',
    iconName: 'dns',
    icon3dName: 'motherboard',
    description: 'System motherboards, power supply units and internal PC components',
    examples: ['Intel & AMD Motherboards', '80-Plus Certified PSUs', 'PCIe Wi-Fi 6 Cards', 'Thermal Compound Paste'],
    keywords: ['motherboard', 'mainboard', 'psu', 'power supply', 'cabinet', 'cooler', 'smps', 'graphics card', 'thermal paste'],
  },
];

interface AccessoriesScreenProps {
  products?: ProductItem[];
  onOpenBooking?: () => void;
}

export const AccessoriesScreen: React.FC<AccessoriesScreenProps> = ({
  products: initialProducts,
  onOpenBooking,
}) => {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter State
  const initialCategoryParam = searchParams.get('category') || 'All';
  const initialSearchParam = searchParams.get('q') || '';

  const [products, setProducts] = useState<ProductItem[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : []
  );
  const [isLoading, setIsLoading] = useState(
    !(initialProducts && initialProducts.length > 0)
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryParam);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchParam);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'availability' | 'name'>('featured');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const itemsPerPage = 12;

  // Enquiry Modal State
  const [enquiryItem, setEnquiryItem] = useState<{ name: string; specs?: string; code?: string; price?: number } | null>(null);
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

  // Fetch live products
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
            console.warn('Accessories: Sheet backend query failed:', err);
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

  // Sync category param with URL
  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (catId === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', catId);
    }
    setSearchParams(newParams, { replace: true });
    setIsFilterDrawerOpen(false);
  };

  // Sync search param with URL
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    const newParams = new URLSearchParams(searchParams);
    if (!value.trim()) {
      newParams.delete('q');
    } else {
      newParams.set('q', value.trim());
    }
    setSearchParams(newParams, { replace: true });
  };

  // Helper to match product to category
  const matchesCategory = (p: ProductItem, catId: string): boolean => {
    if (catId === 'All') return true;
    const cat = ACCESSORY_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return true;

    const target = `${p.category || ''} ${p.name || ''} ${p.brand || ''} ${(p.specs || []).join(' ')}`.toLowerCase();
    return (
      (p.category || '').toLowerCase() === cat.shortLabel.toLowerCase() ||
      (p.category || '').toLowerCase() === cat.name.toLowerCase() ||
      cat.keywords.some((kw) => target.includes(kw))
    );
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return products
      .filter((p) => {
        const inCategory = matchesCategory(p, selectedCategory);
        if (!inCategory) return false;

        if (!q) return true;
        const searchTarget = `${p.name} ${p.category || ''} ${p.brand || ''} ${p.id || ''} ${(p.specs || []).join(' ')}`.toLowerCase();
        return searchTarget.includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') {
          return (Number(a.price) || 0) - (Number(b.price) || 0);
        }
        if (sortBy === 'price-desc') {
          return (Number(b.price) || 0) - (Number(a.price) || 0);
        }
        if (sortBy === 'availability') {
          if (a.inStock && !b.inStock) return -1;
          if (!a.inStock && b.inStock) return 1;
          return 0;
        }
        if (sortBy === 'name') {
          return a.name.localeCompare(b.name);
        }
        return 0;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  // Modal Handlers
  const handleOpenProductEnquiry = (prod: ProductItem) => {
    trackProductInteraction('enquire', prod.name, prod.price, prod.category);
    setEnquiryItem({
      name: prod.name,
      specs: (prod.specs || []).join(', '),
      code: prod.id,
      price: prod.price,
    });
    setEnqSubmitted(false);
    setEnqError('');
    setEnqMessage(`Inquiring about availability, GST price and procurement for: ${prod.name}`);
  };

  const handleOpenCategoryEnquiry = (category: AccessoryCategoryInfo) => {
    setEnquiryItem({
      name: category.name,
      specs: category.examples.join(', '),
    });
    setEnqSubmitted(false);
    setEnqError('');
    setEnqMessage(`Inquiry for ${category.name}: Please provide available models, capacity options, and GST quotation.`);
  };

  const handleCloseEnquiry = () => {
    setEnquiryItem(null);
    setEnqSubmitted(false);
    setEnqError('');
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError('');

    if (enqWebsite.trim() !== '') return;

    if (!isValidIndianMobile(enqPhone)) {
      setEnqError('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    const cleanPhone = sanitizeIndianPhone(enqPhone);
    setIsSubmittingEnq(true);

    const fullMessage = enquiryItem
      ? `Accessories & Spares Inquiry: ${enquiryItem.name} ${enquiryItem.code ? `(Code: ${enquiryItem.code})` : ''} ${enquiryItem.price ? `(Price: ₹${enquiryItem.price})` : ''}. Specs/Requirements: ${enqMessage}`
      : `Accessories & Spares Quote: ${enqMessage}`;

    try {
      if (isSheetConnected()) {
        const res = await submitLead({
          kind: 'lead',
          source: 'product',
          name: enqName.trim(),
          phone: cleanPhone,
          email: enqEmail.trim(),
          company: enqCompany.trim(),
          message: fullMessage,
          page: 'shop/accessories',
          website: '',
        });

        if (res.ok) {
          setEnqRef(res.ref || `ACC-${Math.floor(1000 + Math.random() * 9000)}`);
          setEnqSubmitted(true);
          return;
        } else {
          setEnqError(res.error || 'Failed to submit quote request. Please reach us via WhatsApp or phone.');
          return;
        }
      }

      setEnqError('Backend is currently offline. Please reach our hardware desk via WhatsApp or phone.');
    } catch (err: any) {
      setEnqError(getFriendlyErrorMessage(err?.message) || 'Failed to submit quote request. Please call or WhatsApp us.');
    } finally {
      setIsSubmittingEnq(false);
    }
  };

  const activeCategoryInfo = ACCESSORY_CATEGORIES.find((c) => c.id === selectedCategory);

  // SEO Schema
  const accessoriesBreadcrumbSchema = {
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
        name: 'Hardware & Computers',
        item: 'https://itkingdom.in/shop',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Accessories & Spares',
        item: 'https://itkingdom.in/shop/accessories',
      },
    ],
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 py-10 min-h-screen transition-colors duration-200">
      <SEO
        title="Computer Accessories & Spares in Bengaluru | IT Kingdom"
        description="Source SSDs, RAM, laptop chargers, batteries, pen drives, cables and replacement computer spares in Bengaluru with official GST invoices."
        canonicalPath="/shop/accessories"
        schema={accessoriesBreadcrumbSchema}
        manualPrerenderReady={true}
      />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Home
          </Link>
          <ChevronRight className="size-3 text-slate-400 dark:text-slate-600" />
          <Link to="/shop" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Shop
          </Link>
          <ChevronRight className="size-3 text-slate-400 dark:text-slate-600" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">Accessories &amp; Spares</span>
        </nav>

        {/* Header Lockup */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-3xl space-y-2">
            <span className="text-blue-600 dark:text-blue-400 text-[11px] font-bold tracking-widest uppercase block">
              BENGALURU IT HARDWARE &amp; UPGRADES
            </span>
            <h1 className="font-headline font-extrabold text-3xl md:text-4xl lg:text-5xl text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
              Computer Accessories &amp; Spares in Bengaluru
            </h1>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 font-normal leading-relaxed pt-1">
              Source solid-state drives, RAM memory, original laptop chargers, batteries, pen drives, cables, and compatible spares for commercial and home systems across Bengaluru.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors shadow-2xs"
            >
              <RotateCcw className="size-3.5" />
              <span>All Shop Pathways</span>
            </Link>
            {settings.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  'Hi IT Kingdom, I need assistance with computer accessories & spares availability in Bengaluru.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('accessories_header', 'direct')}
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs"
              >
                <MessageCircle className="size-4" />
                <span>WhatsApp Desk</span>
              </a>
            )}
          </div>
        </div>

        {/* Trust Badges Ribbon */}
        <div className="w-full bg-blue-50/70 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-blue-100 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="size-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-bold">100% Official GST Tax Invoices (18% ITC)</span>
          </div>
          <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
          <div className="flex items-center gap-2.5">
            <Zap className="size-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-bold">Same-Day Diagnostic Verification in Bengaluru</span>
          </div>
          <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
          <div className="flex items-center gap-2.5">
            <Cpu className="size-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs sm:text-sm font-bold">OEM Compatibility &amp; Lab-Tested Hardware</span>
          </div>
        </div>

        {/* Search, Filter Chips & Sort Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-full sm:w-96">
              <SearchInput
                placeholder="Search by SSD, RAM, charger, model or part..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onClear={() => handleSearchChange('')}
              />
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
              {/* Mobile Filter Drawer Toggle */}
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-xs font-semibold cursor-pointer"
              >
                <Filter className="size-3.5" />
                <span>Categories</span>
                {selectedCategory !== 'All' && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                )}
              </button>

              {/* Sort Selector */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <SlidersHorizontal className="size-3.5 text-slate-500" />
                <span className="hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="featured">Featured Categories</option>
                  <option value="availability">In-Stock First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Alphabetical (A–Z)</option>
                </select>
              </div>

              {products.length > 0 && (
                <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 pl-1">
                  {filteredProducts.length} items
                </span>
              )}
            </div>
          </div>

          {/* Desktop Category Filter Chips */}
          <div className="hidden lg:flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              type="button"
              onClick={() => handleSelectCategory('All')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              All Categories
            </button>
            {ACCESSORY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon3D name={cat.icon3dName || cat.iconName} size={16} interactive={false} alt={cat.shortLabel} />
                <span>{cat.shortLabel}</span>
              </button>
            ))}
          </div>

          {/* Active Filter Indicator */}
          {selectedCategory !== 'All' && (
            <div className="flex items-center justify-between bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-xl px-4 py-2.5 text-xs text-blue-700 dark:text-blue-300">
              <div className="flex items-center gap-2">
                <span className="font-semibold">Filtered by:</span>
                <span className="font-bold underline">{activeCategoryInfo?.name || selectedCategory}</span>
              </div>
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline cursor-pointer"
              >
                <X className="size-3.5" />
                <span>Clear filter</span>
              </button>
            </div>
          )}
        </div>

        {/* CATALOGUE CONTENT STATE HANDLING */}
        {isLoading ? (
          <div className="text-center py-20 space-y-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-600 rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Checking live accessories &amp; spares inventory...</p>
          </div>
        ) : products.length > 0 && filteredProducts.length > 0 ? (
          /* When products exist in the database and match the search */
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpenEnquiry={handleOpenProductEnquiry}
                  showGstBreakdown={false}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  className="text-xs font-semibold"
                >
                  Previous
                </Button>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono px-3">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  className="text-xs font-semibold"
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        ) : products.length > 0 && filteredProducts.length === 0 ? (
          /* When products exist but current search/filter yields zero */
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 text-center border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
              <AlertCircle className="size-7" />
            </div>
            <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
              No matching accessories found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              We couldn't find any products matching &quot;<strong className="text-slate-900 dark:text-slate-100">{searchQuery}</strong>&quot; under{' '}
              <strong className="text-slate-800 dark:text-slate-200">{activeCategoryInfo?.name || 'the selected filter'}</strong>.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="text-xs font-semibold"
              >
                Reset Search &amp; Filters
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  handleOpenCategoryEnquiry(
                    activeCategoryInfo || {
                      id: 'custom',
                      name: `Part: ${searchQuery}`,
                      shortLabel: 'Custom Part',
                      iconName: 'build',
                      description: 'Custom part sourcing',
                      examples: [],
                      keywords: [],
                    }
                  )
                }
                className="text-xs font-bold"
              >
                Request Custom Part Quote
              </Button>
            </div>
          </div>
        ) : (
          /* When Sheet has zero active products: Render Category Directory & Direct Sourcing Matrix */
          <div className="space-y-8">
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm space-y-3 border border-slate-700/50">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Daily Sourcing &amp; Procurement Active in Bengaluru</span>
              </div>
              <h2 className="font-headline font-bold text-xl sm:text-2xl text-white">
                Direct Hardware Sourcing Across 9 Core Categories
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                We maintain active daily procurement channels with tier-1 component distributors in Bengaluru. Select a category below or submit your requirements for itemized GST quotations.
              </p>
            </div>

            {/* 9 Category Procurement Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ACCESSORY_CATEGORIES.filter((cat) => {
                if (selectedCategory === 'All') return true;
                return cat.id === selectedCategory;
              }).map((category) => (
                <div
                  key={category.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-500/40 dark:hover:border-blue-500/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-slate-800 dark:to-slate-800/60 border border-blue-200 dark:border-slate-700 flex items-center justify-center p-1 group-hover:scale-105 transition-transform shadow-2xs">
                        <Icon3D name={category.icon3dName || category.iconName} size={38} glow={true} alt={category.name} />
                      </div>
                      <Badge variant="surface" size="sm" className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] border border-emerald-200/60 dark:border-emerald-800/40">
                        AVAILABLE TO SOURCE
                      </Badge>
                    </div>

                    <div>
                      <h3 className="font-headline font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                        {category.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        Common Specifications:
                      </span>
                      {category.examples.map((ex, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="size-3 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>{ex}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-5 mt-4 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCategoryEnquiry(category)}
                      className="text-xs font-semibold py-2 px-2"
                    >
                      Request Quote
                    </Button>
                    {settings.whatsapp ? (
                      <a
                        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                          `Hi IT Kingdom, I would like to inquire about availability and pricing for: ${category.name}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold py-2 px-2 bg-[#25D366] hover:bg-emerald-600 text-white transition-colors shadow-xs active:scale-95"
                      >
                        <MessageCircle className="size-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenCategoryEnquiry(category)}
                        className="text-xs font-semibold py-2 px-2"
                      >
                        Enquire
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Embedded Quotation & Contact Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <span className="text-blue-600 dark:text-blue-400 text-[10px] font-bold tracking-widest uppercase block">
              HARDWARE COMPATIBILITY SUPPORT
            </span>
            <h3 className="font-headline font-bold text-xl text-slate-900 dark:text-slate-100">
              Not Sure Which Specification You Need?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Our Bengaluru lab engineers can check your laptop or desktop motherboard model, verify RAM generation (DDR4 vs DDR5), pin counts, or confirm NVMe slot compatibility before you purchase.
            </p>
            <div className="pt-2 space-y-2.5">
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-750 text-blue-600 dark:text-blue-400 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                >
                  <Phone className="size-4" />
                  <span>Call Hardware Desk: {settings.phone}</span>
                </a>
              )}
              {onOpenBooking && (
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="w-full inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-xs"
                >
                  <span>Book Lab Inspection / Installation</span>
                  <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div>
              <span className="text-amber-600 dark:text-amber-400 text-[10px] font-bold tracking-widest uppercase block mb-1">
                INSTANT HARDWARE ENQUIRY
              </span>
              <h3 className="font-headline font-bold text-lg text-slate-900 dark:text-slate-100">
                Request Itemized GST Quotation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Provide your part requirement or laptop model number. We respond with current Bengaluru inventory pricing.
              </p>
            </div>

            {enqSubmitted ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="size-5" />
                </div>
                <h4 className="font-headline font-bold text-sm text-emerald-950 dark:text-emerald-200">Quote Request Logged</h4>
                <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed max-w-md mx-auto">
                  Thank you! Reference code: <strong className="font-mono">{enqRef}</strong>. Our hardware desk will verify availability and reach out with itemized pricing.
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
                  <div className="p-2.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-xl">
                    {enqError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={enqName}
                      onChange={(e) => setEnqName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={enqPhone}
                      onChange={(e) => setEnqPhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={enqEmail}
                      onChange={(e) => setEnqEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">Company / Organization</label>
                    <input
                      type="text"
                      placeholder="Company name (optional)"
                      value={enqCompany}
                      onChange={(e) => setEnqCompany(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">Component / Part Specifications</label>
                  <textarea
                    rows={3}
                    placeholder="Specify part model (e.g. Crucial 1TB NVMe, Dell 65W Type-C adapter, 16GB DDR4 3200MHz RAM)..."
                    value={enqMessage}
                    onChange={(e) => setEnqMessage(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    Submit Quotation Request
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Category Drawer */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs lg:hidden animate-fade-in">
          <div className="w-full max-h-[80vh] bg-white dark:bg-slate-900 rounded-t-3xl p-5 overflow-y-auto space-y-4 text-left shadow-2xl border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-blue-600 dark:text-blue-400" />
                <h3 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100">
                  Filter Accessories by Category
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
                  selectedCategory === 'All'
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>All Categories</span>
                {selectedCategory === 'All' && <CheckCircle2 className="size-4 text-blue-600 dark:text-blue-400" />}
              </button>

              {ACCESSORY_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
                    selectedCategory === cat.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon3D name={cat.icon3dName || cat.iconName} size={20} interactive={false} alt={cat.name} />
                    <span>{cat.name}</span>
                  </div>
                  {selectedCategory === cat.id && <CheckCircle2 className="size-4 text-blue-600 dark:text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Product / Category Enquiry Modal */}
      <Dialog
        isOpen={Boolean(enquiryItem)}
        onClose={handleCloseEnquiry}
        maxWidth="lg"
      >
        {enquiryItem && (
          <>
            <DialogHeader
              title={`Request Quote: ${enquiryItem.name}`}
              subtitle="Provide your details below to receive availability, official GST invoicing, and dispatch timelines across Bengaluru."
              onClose={handleCloseEnquiry}
            />

            <div className="p-6">
              {enqSubmitted ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="size-6" />
                  </div>
                  <h3 className="font-headline font-bold text-lg text-emerald-950 dark:text-emerald-200">
                    Quote Request Received!
                  </h3>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 max-w-sm mx-auto leading-relaxed">
                    Thank you! Reference code is <strong className="font-mono">{enqRef}</strong>. Our hardware procurement team will get back to you shortly.
                  </p>
                  <div className="pt-3">
                    <Button variant="primary" size="sm" onClick={handleCloseEnquiry}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitEnquiry} className="space-y-4">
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
                    <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-xl">
                      {enqError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Full name"
                        value={enqName}
                        onChange={(e) => setEnqName(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile"
                        value={enqPhone}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="email@example.com"
                        value={enqEmail}
                        onChange={(e) => setEnqEmail(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">
                        Company Name (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="Organization or firm"
                        value={enqCompany}
                        onChange={(e) => setEnqCompany(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 uppercase mb-1">
                      Specifications &amp; Quantities
                    </label>
                    <textarea
                      rows={3}
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      placeholder="Specify required capacity, laptop model, connector type or quantities needed..."
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    {settings.whatsapp && (
                      <a
                        href={getWhatsAppFallbackUrl(
                          settings.whatsapp,
                          `Hi IT Kingdom, I am requesting a quote for: ${enquiryItem.name}. Notes: ${enqMessage}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                      >
                        <MessageCircle className="size-4" />
                        <span>Or send via WhatsApp</span>
                      </a>
                    )}

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <Button type="button" variant="ghost" size="sm" onClick={handleCloseEnquiry}>
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isSubmittingEnq}
                        className="font-bold"
                      >
                        Submit Request
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </Dialog>
    </div>
  );
};
