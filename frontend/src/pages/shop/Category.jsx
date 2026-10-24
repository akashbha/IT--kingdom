import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Filter,
  X,
  RotateCcw,
  SlidersHorizontal,
  ArrowLeft,
  Package,
  Search,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { ProductCard } from '../../components/common/ProductCard';
import { SEO } from '../../components/SEO';

const CATEGORY_NAMES = {
  laptops: 'Laptops',
  desktops: 'Desktops',
  accessories: 'Accessories',
  cctv: 'CCTV',
  network: 'Network',
};

export default function Category() {
  const { category = 'laptops' } = useParams();
  const navigate = useNavigate();

  const formattedCategory = useMemo(() => {
    const raw = String(category).toLowerCase().trim();
    return CATEGORY_NAMES[raw] || raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [category]);

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Sidebar Filters
  // 1. Condition: New / Refurbished (Checkboxes)
  const [selectedConditions, setSelectedConditions] = useState({
    New: true,
    Refurbished: true,
  });

  // 2. Price Range: All, Under ₹20k, ₹20k-₹50k, ₹50k+ (Radio)
  const [priceRange, setPriceRange] = useState('all'); // 'all' | 'under-20k' | '20k-50k' | '50k-plus'

  // 3. Stock: In Stock only (Toggle)
  const [inStockOnly, setInStockOnly] = useState(false);

  // Mobile filter drawer state
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Fetch category products from backend API
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    const url = `/api/products?category=${encodeURIComponent(formattedCategory)}`;

    fetch(url)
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
          console.error('Error fetching category products:', err);
          setError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [formattedCategory]);

  // Toggle condition checkbox
  const handleToggleCondition = (cond) => {
    setSelectedConditions((prev) => ({
      ...prev,
      [cond]: !prev[cond],
    }));
  };

  // Reset all filters
  const handleClearFilters = () => {
    setSelectedConditions({
      New: true,
      Refurbished: true,
    });
    setPriceRange('all');
    setInStockOnly(false);
    setSearchQuery('');
  };

  const hasActiveFilters = useMemo(() => {
    return (
      !selectedConditions.New ||
      !selectedConditions.Refurbished ||
      priceRange !== 'all' ||
      inStockOnly ||
      searchQuery.trim() !== ''
    );
  }, [selectedConditions, priceRange, inStockOnly, searchQuery]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Condition filter
      const pCond = (p.condition || 'New').toLowerCase();
      const allowNew = selectedConditions.New;
      const allowRefurb = selectedConditions.Refurbished;

      if (pCond.includes('new') && !allowNew) return false;
      if (pCond.includes('refurb') && !allowRefurb) return false;
      if (!pCond.includes('new') && !pCond.includes('refurb')) {
        if (!allowNew && !allowRefurb) return false;
      }

      // 2. Price Range filter
      const price = Number(p.price) || 0;
      if (priceRange === 'under-20k' && price >= 20000) return false;
      if (priceRange === '20k-50k' && (price < 20000 || price > 50000)) return false;
      if (priceRange === '50k-plus' && price < 50000) return false;

      // 3. Stock Status filter
      if (inStockOnly) {
        const isOutOfStock =
          (p.stockStatus || '').toLowerCase() === 'out of stock' || p.inStock === false;
        if (isOutOfStock) return false;
      }

      // 4. In-page search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = (p.name || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        return name.includes(q) || desc.includes(q);
      }

      return true;
    });
  }, [products, selectedConditions, priceRange, inStockOnly, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f8f9ff] dark:bg-[#071324] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <SEO
        title={`${formattedCategory} | IT Kingdom Bengaluru Store`}
        description={`Browse our inventory of ${formattedCategory} with verified pricing, testing certification, and local Bengaluru delivery.`}
        canonicalPath={`/shop/${category}`}
      />

      {/* Header & Breadcrumb */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                <Link to="/shop" className="hover:text-[#0059bb] dark:hover:text-blue-400">
                  Shop
                </Link>
                <ChevronRight className="size-3 text-slate-400" />
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formattedCategory}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {formattedCategory}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Showing {filteredProducts.length} of {products.length} items in Bengaluru inventory
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search within category */}
              <div className="relative w-full sm:w-64">
                <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder={`Search ${formattedCategory}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0059bb]"
                />
              </div>

              {/* Mobile Filter Button */}
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer"
              >
                <Filter className="size-4" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="size-2 rounded-full bg-[#cd4811]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* ======================================================= */}
          {/* 4.2 SIDEBAR FILTERS (DESKTOP)                           */}
          {/* ======================================================= */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-6 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-[#cd4811]" />
                Filters
              </h2>
              {hasActiveFilters && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-medium text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="size-3" /> Clear All
                </button>
              )}
            </div>

            {/* Filter 1: Condition (Checkboxes) */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Condition
              </h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={selectedConditions.New}
                    onChange={() => handleToggleCondition('New')}
                    className="size-4 rounded-md border-slate-300 text-[#0059bb] focus:ring-[#0059bb] cursor-pointer"
                  />
                  <span>New</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={selectedConditions.Refurbished}
                    onChange={() => handleToggleCondition('Refurbished')}
                    className="size-4 rounded-md border-slate-300 text-[#0059bb] focus:ring-[#0059bb] cursor-pointer"
                  />
                  <span>Refurbished</span>
                </label>
              </div>
            </div>

            {/* Filter 2: Price Range (Radio) */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Price Range
              </h3>
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {[
                  { value: 'all', label: 'All Prices' },
                  { value: 'under-20k', label: 'Under ₹20,000' },
                  { value: '20k-50k', label: '₹20,000 – ₹50,000' },
                  { value: '50k-plus', label: '₹50,000+' },
                ].map((range) => (
                  <label
                    key={range.value}
                    className="flex items-center gap-2.5 cursor-pointer select-none"
                  >
                    <input
                      type="radio"
                      name="priceRangeDesktop"
                      value={range.value}
                      checked={priceRange === range.value}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="size-4 border-slate-300 text-[#0059bb] focus:ring-[#0059bb] cursor-pointer"
                    />
                    <span>{range.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filter 3: Stock Status (Toggle) */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Stock
                  </h3>
                  <p className="text-[11px] text-slate-500">In Stock only</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInStockOnly(!inStockOnly)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#0059bb] ${
                    inStockOnly ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                  role="switch"
                  aria-checked={inStockOnly}
                >
                  <span
                    className={`pointer-events-none inline-block size-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      inStockOnly ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Other Categories Links */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Other Categories
              </span>
              <div className="flex flex-col gap-1 text-xs">
                {Object.entries(CATEGORY_NAMES)
                  .filter(([key]) => key !== category.toLowerCase())
                  .map(([key, name]) => (
                    <Link
                      key={key}
                      to={`/shop/${key}`}
                      className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400 py-1 transition-colors"
                    >
                      → {name}
                    </Link>
                  ))}
              </div>
            </div>
          </aside>

          {/* ======================================================= */}
          {/* PRODUCT LISTING & 4.3 EMPTY STATE                       */}
          {/* ======================================================= */}
          <main className="flex-1 w-full">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse p-5"
                  />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              /* 4.3 EMPTY STATE HANDLING */
              <div className="p-12 text-center bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-xl mx-auto my-8">
                <div className="size-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 flex items-center justify-center mx-auto mb-4 text-amber-600 dark:text-amber-400">
                  <Package className="size-7 stroke-[1.5]" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  No products found matching your criteria.
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                  Clear filters to see all items in {formattedCategory}, or contact our shop desk for
                  custom procurement.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={handleClearFilters}
                    className="px-5 py-2.5 rounded-xl bg-[#cd4811] hover:bg-[#b03d0d] text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <Link
                    to="/shop"
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm transition-colors"
                  >
                    View All Categories
                  </Link>
                </div>
              </div>
            ) : (
              /* PRODUCT GRID */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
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
          </main>
        </div>
      </div>

      {/* ======================================================= */}
      {/* MOBILE FILTER DRAWER                                    */}
      {/* ======================================================= */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-xs">
          <div className="relative w-80 max-w-[85vw] h-full bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6 overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Filter className="size-4 text-[#cd4811]" /> Filters
                </h2>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Condition */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase text-slate-500">Condition</span>
                <label className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedConditions.New}
                    onChange={() => handleToggleCondition('New')}
                    className="size-4 rounded text-[#0059bb]"
                  />
                  <span>New</span>
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedConditions.Refurbished}
                    onChange={() => handleToggleCondition('Refurbished')}
                    className="size-4 rounded text-[#0059bb]"
                  />
                  <span>Refurbished</span>
                </label>
              </div>

              {/* Price Range */}
              <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold uppercase text-slate-500">Price Range</span>
                {[
                  { value: 'all', label: 'All Prices' },
                  { value: 'under-20k', label: 'Under ₹20,000' },
                  { value: '20k-50k', label: '₹20,000 – ₹50,000' },
                  { value: '50k-plus', label: '₹50,000+' },
                ].map((range) => (
                  <label key={range.value} className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="priceRangeMobile"
                      value={range.value}
                      checked={priceRange === range.value}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="size-4 text-[#0059bb]"
                    />
                    <span>{range.label}</span>
                  </label>
                ))}
              </div>

              {/* Stock */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">In Stock only</span>
                <button
                  type="button"
                  onClick={() => setInStockOnly(!inStockOnly)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    inStockOnly ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block size-4 transform rounded-full bg-white shadow-md transition duration-200 ${
                      inStockOnly ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={handleClearFilters}
                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Clear
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2 rounded-xl bg-[#cd4811] text-white text-xs font-semibold shadow-xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
