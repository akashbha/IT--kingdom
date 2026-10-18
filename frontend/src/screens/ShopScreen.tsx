import React, { useState } from 'react';
import { PRODUCTS_DATA, ProductItem } from '../data/mockData';

interface ShopScreenProps {
  initialCategory?: string;
  onAddToCart: (product: ProductItem) => void;
  onOpenCart: () => void;
  products?: ProductItem[];
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  initialCategory,
  onAddToCart,
  onOpenCart,
  products = PRODUCTS_DATA,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showGstBreakdown, setShowGstBreakdown] = useState(true);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const categories = [
    'All',
    'Commercial Laptops',
    'Thermal & Laser Printers',
    'HD CCTV Cameras',
    'Network Devices',
    'Desktop Workstations',
    'Professional Monitors',
    'Storage & SSD Drives',
    'Laptop Accessories',
    'Structured Cabling',
    'Licensed Software & OS',
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.specs.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return 0;
  });

  const handleAdd = (product: ProductItem) => {
    onAddToCart(product);
    setAddedToast(product.name);
    setTimeout(() => setAddedToast(null), 3000);
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="text-[#0059bb] text-[10px] font-bold tracking-widest uppercase block mb-1">
              OFFICIAL BENGALURU IT HARDWARE REPOSITORY
            </span>
            <h1 className="font-headline font-extrabold text-3xl md:text-4xl text-[#0b1c30] tracking-tight">
              Enterprise &amp; Commercial Hardware Store
            </h1>
            <p className="text-base text-[#414754] mt-2">
              New and certified refurbished equipment backed by up to 1-year warranty and official GST tax invoices for seamless 18% input credit.
            </p>
          </div>

          {/* Quick GST Toggle */}
          <div className="flex items-center gap-2 bg-[#dce9ff] px-3.5 py-2 rounded-xl text-xs font-semibold text-[#001c37] border border-[#c4dcff]">
            <input
              type="checkbox"
              id="gstToggle"
              checked={showGstBreakdown}
              onChange={(e) => setShowGstBreakdown(e.target.checked)}
              className="rounded accent-[#0059bb] w-4 h-4 cursor-pointer"
            />
            <label htmlFor="gstToggle" className="cursor-pointer select-none">
              Show 18% GST Input Credit Deduction
            </label>
          </div>
        </div>

        {/* Added Toast Notification */}
        {addedToast && (
          <div className="fixed top-24 right-6 z-50 bg-[#0059bb] text-white px-4 py-3 rounded-xl shadow-xl flex items-center justify-between gap-4 animate-bounce">
            <div className="flex items-center gap-2 text-xs">
              <span className="material-symbols-outlined text-[18px]">shopping_cart</span>
              <span>Added to Hardware Quote: <strong>{addedToast}</strong></span>
            </div>
            <button
              onClick={onOpenCart}
              className="bg-white text-[#0059bb] text-[11px] font-bold px-2.5 py-1 rounded"
            >
              View Cart
            </button>
          </div>
        )}

        {/* Category Filter Pills (Scrollable on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0059bb] text-white shadow-sm'
                  : 'bg-white text-[#414754] border border-[#e5eeff] hover:bg-[#eff4ff]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#e5eeff] shadow-sm">
          <div className="relative w-full sm:w-80">
            <span className="material-symbols-outlined absolute left-3 top-2 text-[18px] text-[#717786]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by brand, model or spec (e.g. ThinkPad, 4K, NVMe)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#eff4ff] border border-transparent rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#0b1c30] focus:outline-none focus:border-[#0059bb]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end text-xs text-[#414754]">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#eff4ff] border border-[#e5eeff] rounded-lg px-2.5 py-1.5 text-xs text-[#0b1c30] focus:outline-none"
            >
              <option value="featured">Featured Inventory</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <span className="text-slate-400">·</span>
            <span className="font-mono font-bold text-[#0059bb]">{filteredProducts.length} items</span>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => {
            const exGst = Math.round(p.price / 1.18);
            const gstCredit = p.price - exGst;

            return (
              <div
                key={p.id}
                className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Hub Stock & Condition */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>{p.hubLocation}</span>
                    </span>
                    <span className="text-[10px] font-semibold text-[#49607e] bg-[#eff4ff] px-2 py-0.5 rounded">
                      {p.condition}
                    </span>
                  </div>

                  {/* Icon & Category */}
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{p.icon}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0059bb]">
                        {p.category}
                      </span>
                      <h3 className="font-headline font-bold text-sm text-[#0b1c30] leading-snug line-clamp-2">
                        {p.name}
                      </h3>
                    </div>
                  </div>

                  {/* Specs List */}
                  <div className="bg-[#eff4ff] rounded-lg p-3 my-3 space-y-1">
                    {p.specs.map((s, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-xs text-[#414754]">
                        <span className="text-[#0059bb] text-[10px]">■</span>
                        <span className="line-clamp-1">{s}</span>
                      </div>
                    ))}
                  </div>

                  {/* Warranty Tag */}
                  <div className="flex items-center gap-1 text-[11px] text-[#414754] font-medium mb-3">
                    <span className="material-symbols-outlined text-[16px] text-[#0059bb]">verified</span>
                    <span>{p.warranty}</span>
                  </div>
                </div>

                {/* Pricing & Cart Action */}
                <div className="pt-3 border-t border-[#e5eeff] space-y-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline font-extrabold text-xl text-[#0b1c30]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        ₹{p.mrp.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        Save {Math.round(((p.mrp - p.price) / p.mrp) * 100)}%
                      </span>
                    </div>

                    {showGstBreakdown && (
                      <div className="text-[11px] text-[#0059bb] mt-0.5">
                        Base: <strong>₹{exGst.toLocaleString('en-IN')}</strong> + 18% GST (Tax Credit: ₹{gstCredit.toLocaleString('en-IN')})
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleAdd(p)}
                      className="bg-[#0059bb] hover:bg-[#004493] text-white py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                      <span>Add to Quote</span>
                    </button>
                    <a
                      href={`https://wa.me/919535244594?text=Hi%20IT%20Kingdom,%20I%20am%20interested%20in%20purchasing:%20${encodeURIComponent(p.name)}%20at%20₹${p.price}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#25D366] hover:bg-emerald-600 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-sm transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>Instant Order</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
