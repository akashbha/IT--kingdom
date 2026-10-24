import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  X,
  Search,
  HardDrive,
  MemoryStick,
  Keyboard,
  Cable,
  BatteryCharging,
  Usb,
  ArrowLeft,
  Check,
  RotateCcw,
  Package,
  MessageCircle,
  Sparkles,
  Send,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { trackEvent } from '../../lib/tracking';
import { getWhatsAppFallbackUrl } from '../../services/sheetService';
import { ProductQuoteModal } from '../shop/ProductQuoteModal';

export interface AccessoryItem {
  id: string;
  name: string;
  category: string;
  subCategory?: string;
  price: number;
  mrp?: number;
  image: string;
  specs: string;
  stock: string;
  brand: string;
}

// Fallback accessories dataset matching catalog.fallback.json
const FALLBACK_ACCESSORIES: AccessoryItem[] = [
  {
    id: 'ACC-STR-001',
    name: 'Samsung 980 1TB NVMe M.2 Solid State Drive',
    category: 'Storage',
    subCategory: 'SSD',
    price: 8499,
    mrp: 12500,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    specs: 'PCIe 3.0 NVMe, read up to 3500 MB/s',
    stock: 'In Stock',
    brand: 'Samsung',
  },
  {
    id: 'ACC-STR-002',
    name: 'Crucial BX500 500GB 2.5" SATA SSD',
    category: 'Storage',
    subCategory: 'SSD',
    price: 3299,
    mrp: 4500,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80',
    specs: 'SATA III 6Gb/s, 540MB/s read, 500MB/s write',
    stock: 'In Stock',
    brand: 'Crucial',
  },
  {
    id: 'ACC-STR-003',
    name: 'WD Blue 2TB 3.5" 7200 RPM Internal HDD',
    category: 'Storage',
    subCategory: 'HDD',
    price: 4899,
    mrp: 6500,
    image: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600&auto=format&fit=crop&q=80',
    specs: 'SATA 6 Gb/s, 256MB Cache, high reliability',
    stock: 'In Stock',
    brand: 'Western Digital',
  },
  {
    id: 'ACC-MEM-001',
    name: 'Kingston Fury Beast 16GB DDR4 3200MHz RAM',
    category: 'Memory',
    subCategory: 'RAM',
    price: 3499,
    mrp: 5200,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    specs: '16GB DDR4 3200MHz CL16 DIMM with heat spreader',
    stock: 'In Stock',
    brand: 'Kingston',
  },
  {
    id: 'ACC-MEM-002',
    name: 'Crucial 16GB DDR5 4800MHz SODIMM Laptop RAM',
    category: 'Memory',
    subCategory: 'RAM',
    price: 4699,
    mrp: 6800,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    specs: 'Next-gen DDR5 4800MT/s CL40 for latest laptops',
    stock: 'In Stock',
    brand: 'Crucial',
  },
  {
    id: 'ACC-MEM-003',
    name: 'Corsair Vengeance LPX 32GB (2x16GB) DDR4 3600MHz',
    category: 'Memory',
    subCategory: 'RAM',
    price: 7899,
    mrp: 11000,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80',
    specs: 'Dual-channel desktop kit, pure aluminum heat spreader',
    stock: 'In Stock',
    brand: 'Corsair',
  },
  {
    id: 'ACC-PER-001',
    name: 'Logitech MK270 Wireless Keyboard & Mouse Combo',
    category: 'Peripherals',
    subCategory: 'Keyboard',
    price: 1595,
    mrp: 2295,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    specs: '2.4GHz USB nano receiver, 36-month battery life',
    stock: 'In Stock',
    brand: 'Logitech',
  },
  {
    id: 'ACC-PER-002',
    name: 'Dell KB216 Wired Multimedia USB Keyboard',
    category: 'Peripherals',
    subCategory: 'Keyboard',
    price: 699,
    mrp: 999,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    specs: 'Compact design, chiclet keys, volume control keys',
    stock: 'In Stock',
    brand: 'Dell',
  },
  {
    id: 'ACC-PER-003',
    name: 'Logitech G304 Lightspeed Wireless Gaming Mouse',
    category: 'Peripherals',
    subCategory: 'Mouse',
    price: 2799,
    mrp: 3795,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&auto=format&fit=crop&q=80',
    specs: 'HERO sensor 12,000 DPI, 1ms report rate',
    stock: 'In Stock',
    brand: 'Logitech',
  },
  {
    id: 'ACC-CAB-001',
    name: 'ITK Ultra High Speed HDMI 2.1 8K Braided Cable (2m)',
    category: 'Cables & Adapters',
    subCategory: 'HDMI',
    price: 499,
    mrp: 999,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: '48Gbps bandwidth, 8K@60Hz, 4K@120Hz, eARC',
    stock: 'In Stock',
    brand: 'IT Kingdom',
  },
  {
    id: 'ACC-CAB-002',
    name: 'Type-C to DisplayPort 1.4 4K@144Hz Braided Adapter',
    category: 'Cables & Adapters',
    subCategory: 'Adapter',
    price: 899,
    mrp: 1499,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: 'Thunderbolt 3/4 compatible, aluminum alloy shell',
    stock: 'In Stock',
    brand: 'IT Kingdom',
  },
  {
    id: 'ACC-CAB-003',
    name: 'Cat6 RJ45 Gigabit Ethernet Patch Cable (3m Snagless)',
    category: 'Cables & Adapters',
    subCategory: 'Ethernet',
    price: 249,
    mrp: 499,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: '1000Mbps Gigabit speeds, gold-plated connectors',
    stock: 'In Stock',
    brand: 'IT Kingdom',
  },
  {
    id: 'ACC-PWR-001',
    name: 'Original Dell 65W USB-C AC Power Adapter',
    category: 'Power',
    subCategory: 'Charger',
    price: 2199,
    mrp: 3200,
    image: 'https://images.unsplash.com/photo-1609592806596-4d8b5b1e6267?w=600&auto=format&fit=crop&q=80',
    specs: '5V/9V/15V/20V multi-voltage, Latitude & XPS compatible',
    stock: 'In Stock',
    brand: 'Dell',
  },
  {
    id: 'ACC-PWR-002',
    name: 'HP 65W Smart 4.5mm Blue-Pin Laptop Charger',
    category: 'Power',
    subCategory: 'Charger',
    price: 1799,
    mrp: 2600,
    image: 'https://images.unsplash.com/photo-1609592806596-4d8b5b1e6267?w=600&auto=format&fit=crop&q=80',
    specs: '19.5V 3.33A, original surge protection IC',
    stock: 'In Stock',
    brand: 'HP',
  },
  {
    id: 'ACC-PWR-003',
    name: 'Lenovo 65W Slim Tip Round AC Power Adapter',
    category: 'Power',
    subCategory: 'Charger',
    price: 1899,
    mrp: 2750,
    image: 'https://images.unsplash.com/photo-1609592806596-4d8b5b1e6267?w=600&auto=format&fit=crop&q=80',
    specs: '20V 3.25A ThinkPad & IdeaPad replacement charger',
    stock: 'In Stock',
    brand: 'Lenovo',
  },
  {
    id: 'ACC-HUB-001',
    name: 'Anker 7-in-1 USB-C PD 100W Hub with 4K HDMI',
    category: 'Hubs & Docks',
    subCategory: 'Hub',
    price: 3999,
    mrp: 5499,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: '4K@30Hz HDMI, 100W PD pass-through, SD card reader, 2x USB 3.0',
    stock: 'In Stock',
    brand: 'Anker',
  },
  {
    id: 'ACC-HUB-002',
    name: 'UGREEN 4-Port USB 3.0 Ultra-Slim Data Hub',
    category: 'Hubs & Docks',
    subCategory: 'Hub',
    price: 899,
    mrp: 1499,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: '5Gbps data transfer, plug & play with OTG support',
    stock: 'In Stock',
    brand: 'UGREEN',
  },
  {
    id: 'ACC-HUB-003',
    name: 'Dell DA310 USB-C 7-in-1 Mobile Multiport Adapter',
    category: 'Hubs & Docks',
    subCategory: 'Dock',
    price: 5499,
    mrp: 7999,
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
    specs: 'Compact puck design, HDMI/VGA/DisplayPort, Gigabit LAN, 90W pass-through',
    stock: 'In Stock',
    brand: 'Dell',
  },
];

interface AccessoriesModalProps {
  onClose: () => void;
}

export const AccessoriesModal: React.FC<AccessoriesModalProps> = ({ onClose }) => {
  const { settings } = useSettings();
  const shouldReduceMotion = useReducedMotion();

  const [accessories, setAccessories] = useState<AccessoryItem[]>(FALLBACK_ACCESSORIES);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [quoteItem, setQuoteItem] = useState<AccessoryItem | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Prevent background body scroll while modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Fetch accessories from GET /api/accessories
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetch('/api/accessories?category=all')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (isMounted && data && Array.isArray(data.data) && data.data.length > 0) {
          setAccessories(data.data);
        }
      })
      .catch((err) => {
        console.debug('[AccessoriesModal] Falling back to offline accessories cache:', err);
        // Fallback already pre-loaded into state
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 6 Defined Accessory Categories
  const CATEGORY_TILES = useMemo(() => [
    {
      id: 'Storage',
      name: 'Storage (SSD/HDD)',
      key: 'Storage',
      icon: HardDrive,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              y: [0, -4, 0],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
    {
      id: 'Memory',
      name: 'Memory (RAM)',
      key: 'Memory',
      icon: MemoryStick,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              scale: [1, 1.08, 1],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
    {
      id: 'Peripherals',
      name: 'Peripherals',
      key: 'Peripherals',
      icon: Keyboard,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              rotate: [0, 3, -3, 0],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
    {
      id: 'Cables & Adapters',
      name: 'Cables & Adapters',
      key: 'Cables & Adapters',
      icon: Cable,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              x: [0, 3, -3, 0],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
    {
      id: 'Power',
      name: 'Power & Chargers',
      key: 'Power',
      icon: BatteryCharging,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              scale: [1, 1.05, 1],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
    {
      id: 'Hubs & Docks',
      name: 'Hubs & Docks',
      key: 'Hubs & Docks',
      icon: Usb,
      motionEffect: {
        hover: shouldReduceMotion
          ? {}
          : {
              rotate: [0, 5, 0],
              transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
            },
      },
    },
  ], [shouldReduceMotion]);

  // Counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: accessories.length };
    CATEGORY_TILES.forEach((cat) => {
      counts[cat.key] = accessories.filter(
        (a) => a.category?.toLowerCase() === cat.key.toLowerCase()
      ).length;
    });
    return counts;
  }, [accessories, CATEGORY_TILES]);

  // Filtered & searched accessories
  const filteredItems = useMemo(() => {
    return accessories.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' ||
        item.category?.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.brand || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.subCategory || '').toLowerCase().includes(q) ||
        (item.specs || '').toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [accessories, selectedCategory, searchQuery]);

  const handleRequestQuote = useCallback((item: AccessoryItem) => {
    trackEvent('accessory_product_view', {
      productId: item.id,
      name: item.name,
      category: item.category,
      action: 'request_quote',
    });
    setQuoteProduct(item);
  }, []);

  const handleProductCardClick = (item: AccessoryItem) => {
    trackEvent('accessory_product_view', {
      productId: item.id,
      name: item.name,
      category: item.category,
      action: 'card_view',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="IT Accessories Catalog"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
        animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="w-full max-w-6xl h-full bg-[#F7F5F2] dark:bg-[#0b111e] text-[#11181E] dark:text-[#F7F5F2] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <header className="px-5 py-4 border-b border-[#E5E1DA] dark:border-slate-800 bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-md flex items-center justify-between gap-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1A2B3C] dark:text-[#F7F5F2] hover:text-[#C49A4A] transition-colors py-1.5 px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="size-4 text-[#C49A4A]" />
            <span className="hidden sm:inline">Back to Shop</span>
          </button>

          <div className="text-center">
            <h2 className="font-serif font-bold text-lg sm:text-2xl text-[#11181E] dark:text-white tracking-tight">
              IT Accessories
            </h2>
            <p className="text-[11px] text-[#6B7A88] hidden sm:block">
              Genuine Upgrades, Memory, Fast Storage &amp; Connectivity
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 text-xs font-bold transition-all cursor-pointer"
            >
              <X className="size-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </header>

        {/* MODAL BODY (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8">
          {/* SEARCH BAR */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="size-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7A88]" />
            <input
              type="text"
              placeholder="Search accessories by name, brand, or category…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white dark:bg-[#111a2c] border border-[#E5E1DA] dark:border-slate-800 text-sm text-[#11181E] dark:text-white placeholder-[#6B7A88] focus:outline-none focus:border-[#C49A4A] focus:ring-2 focus:ring-[#C49A4A]/20 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* 6 ACCESSORY CATEGORIES WITH 2D MOTION ICONS */}
          <section aria-labelledby="accessory-categories-label">
            <div className="flex items-center justify-between mb-3">
              <span id="accessory-categories-label" className="text-xs font-bold uppercase tracking-wider text-[#6B7A88]">
                Browse by Hardware Category
              </span>
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C49A4A] hover:underline cursor-pointer"
                >
                  <RotateCcw className="size-3" />
                  <span>Show All ({categoryCounts.All || accessories.length})</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {CATEGORY_TILES.map((cat) => {
                const IconComp = cat.icon;
                const isSelected = selectedCategory.toLowerCase() === cat.key.toLowerCase();
                const count = categoryCounts[cat.key] || 0;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(isSelected ? 'All' : cat.key);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer group relative overflow-hidden ${
                      isSelected
                        ? 'bg-white dark:bg-[#1A2B3C] border-[#C49A4A] shadow-md ring-2 ring-[#C49A4A]/20'
                        : 'bg-white/80 dark:bg-[#111a2c]/80 border-[#E5E1DA] dark:border-slate-800 hover:border-[#C49A4A]/50 hover:bg-white dark:hover:bg-[#111a2c] hover:shadow-sm'
                    }`}
                  >
                    {/* 2D Motion Lucide Icon */}
                    <motion.div
                      whileHover="hover"
                      variants={cat.motionEffect}
                      className="w-12 h-12 rounded-xl bg-[#F7F5F2] dark:bg-slate-800/80 flex items-center justify-center mb-2.5 transition-colors group-hover:bg-[#C49A4A]/10"
                    >
                      <IconComp size={26} strokeWidth={1.75} className="text-[#C49A4A]" />
                    </motion.div>

                    <span className="font-sans font-bold text-xs text-[#11181E] dark:text-[#F7F5F2] group-hover:text-[#C49A4A] transition-colors leading-tight">
                      {cat.name}
                    </span>

                    <span className="text-[10px] text-[#6B7A88] font-mono mt-1">
                      ({count} items)
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* PRODUCT GRID SECTION */}
          <section aria-labelledby="catalog-items-label" className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-t border-[#E5E1DA] dark:border-slate-800 pt-5">
              <div className="flex items-center gap-2">
                <h3 id="catalog-items-label" className="font-serif font-bold text-base sm:text-lg text-[#11181E] dark:text-white">
                  {selectedCategory === 'All' ? 'All Accessories' : selectedCategory}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#1A2B3C]/5 dark:bg-slate-800 text-[#6B7A88]">
                  {filteredItems.length} items
                </span>
              </div>

              {searchQuery && (
                <span className="text-xs text-[#6B7A88]">
                  Filtered by: &ldquo;<span className="text-[#11181E] dark:text-white font-semibold">{searchQuery}</span>&rdquo;
                </span>
              )}
            </div>

            {/* LOADING STATE */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-[#111a2c] rounded-2xl p-4 border border-[#E5E1DA] dark:border-slate-800 animate-pulse space-y-3"
                  >
                    <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                    <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg mt-4" />
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              /* EMPTY STATE */
              <div className="bg-white dark:bg-[#111a2c] rounded-3xl p-10 border border-[#E5E1DA] dark:border-slate-800 text-center space-y-4 max-w-md mx-auto my-6">
                <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-950/40 text-[#C49A4A] flex items-center justify-center mx-auto">
                  <Package className="size-7" />
                </div>
                <h4 className="font-serif font-bold text-base text-[#11181E] dark:text-white">
                  No accessories match your search
                </h4>
                <p className="text-xs text-[#6B7A88]">
                  Try searching for another hardware part name, capacity, or clear active category filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A2B3C] text-white text-xs font-bold hover:bg-[#0D1620] transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-3.5 text-[#C49A4A]" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              /* PRODUCTS GRID: 4 columns desktop, 1 mobile */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                  const discountPercent = item.mrp && item.mrp > item.price
                    ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
                    : null;

                  const whatsAppQuoteUrl = getWhatsAppFallbackUrl(
                    settings.whatsapp,
                    `Hello IT Kingdom, I would like to request a quote for: ${item.name} (${item.id}). Please confirm stock and delivery timeline.`
                  );

                  return (
                    <motion.div
                      key={item.id}
                      initial={shouldReduceMotion ? {} : { opacity: 0, y: 12 }}
                      animate={shouldReduceMotion ? {} : { opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                      onClick={() => handleProductCardClick(item)}
                      className="bg-white dark:bg-[#111a2c] rounded-2xl p-4 border border-[#E5E1DA] dark:border-slate-800 hover:border-[#C49A4A]/60 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                    >
                      <div>
                        {/* Top Badges */}
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1A2B3C]/5 dark:bg-white/10 text-[#1A2B3C] dark:text-[#F7F5F2]">
                            {item.brand}
                          </span>

                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            {item.stock}
                          </span>
                        </div>

                        {/* Product Thumbnail */}
                        <div className="h-32 rounded-xl bg-[#F7F5F2] dark:bg-slate-900/60 p-2 mb-3 flex items-center justify-center overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              // If image fails, replace with a generic placeholder
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80';
                            }}
                          />
                        </div>

                        {/* Title & Specs */}
                        <h4 className="font-sans font-bold text-xs sm:text-sm text-[#11181E] dark:text-[#F7F5F2] group-hover:text-[#C49A4A] transition-colors line-clamp-2 mb-1">
                          {item.name}
                        </h4>

                        <p className="text-[11px] text-[#6B7A88] line-clamp-2 leading-relaxed mb-3">
                          {item.specs}
                        </p>
                      </div>

                      {/* Pricing & CTA Section */}
                      <div className="pt-3 border-t border-[#F0ECE4] dark:border-slate-800 space-y-2 mt-auto">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <span className="font-mono font-bold text-base text-[#11181E] dark:text-white">
                              ₹{item.price.toLocaleString('en-IN')}
                            </span>
                            {item.mrp && item.mrp > item.price && (
                              <span className="ml-2 font-mono text-[11px] text-[#6B7A88] line-through">
                                ₹{item.mrp.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>

                          {discountPercent && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                              {discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        {/* Two Actions: Request Quote (Brass) + WhatsApp */}
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRequestQuote(item);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C]"
                          >
                            <Send className="size-3.5" />
                            <span>Request Quote</span>
                          </button>

                          <a
                            href={whatsAppQuoteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border border-[#E5E1DA] dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 text-[#11181E] dark:text-slate-300 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <MessageCircle className="size-3 text-emerald-500" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </motion.div>

      {/* Product Quote Modal */}
      <ProductQuoteModal
        isOpen={Boolean(quoteItem)}
        onClose={() => setQuoteItem(null)}
        product={quoteItem}
      />
    </motion.div>
  );
};
