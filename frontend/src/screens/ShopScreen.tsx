import React, { useState, useEffect } from 'react';
import { ProductItem } from '../data/mockData';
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
  NOT_CONNECTED_MSG,
} from '../services/sheetService';

interface ShopScreenProps {
  initialCategory?: string;
  onAddToCart: (product: ProductItem) => void;
  onOpenCart: () => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({
  initialCategory,
  onAddToCart,
  onOpenCart,
}) => {
  const [products, setProducts] = useState<SheetProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showGstBreakdown, setShowGstBreakdown] = useState(true);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Product Enquiry Lead Modal State
  const [enquiryProduct, setEnquiryProduct] = useState<SheetProduct | null>(null);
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

  // Fetch products directly from Apps Script backend
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchProducts()
      .then((data) => {
        if (isMounted) {
          setProducts(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch products from Sheet backend:', err);
        if (isMounted) {
          setProducts([]);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamically derive categories from sheet products
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

  const filteredProducts = products
    .filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.code || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => {
      const priceA = Number(a.price) || 0;
      const priceB = Number(b.price) || 0;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      return 0;
    });

  const handleAdd = (product: SheetProduct) => {
    const cartProduct: ProductItem = {
      id: product.code || product.name,
      name: product.name,
      category: product.category,
      brand: product.category || 'Hardware',
      price: Number(product.price) || 0,
      mrp: Math.round((Number(product.price) || 0) * 1.18),
      condition: 'Brand New',
      specs: product.description ? [product.description] : [],
      warranty: 'Standard Warranty Included',
      inStock: true,
      hubLocation: 'Bengaluru Central Hub',
      gstRate: 18,
      icon: 'inventory_2',
    };

    onAddToCart(cartProduct);
    setAddedToast(product.name);
    setTimeout(() => setAddedToast(null), 3000);
  };

  const handleOpenEnquiry = (prod: SheetProduct) => {
    setEnquiryProduct(prod);
    setEnqSubmitted(false);
    setEnqError('');
    setEnqMessage(`Inquiring about availability and bulk procurement for: ${prod.name}`);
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

    if (!isSheetConnected()) {
      setEnqError(NOT_CONNECTED_MSG);
      return;
    }

    if (!isValidIndianMobile(enqPhone)) {
      setEnqError('Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9.');
      return;
    }

    if (!enquiryProduct) return;

    const cleanPhone = sanitizeIndianPhone(enqPhone);
    setIsSubmittingEnq(true);

    try {
      const fullMessage = `Product Inquiry: ${enquiryProduct.name} (Code: ${enquiryProduct.code || 'N/A'}, Price: ₹${
        enquiryProduct.price
      }). Note: ${enqMessage}`;

      const res = await submitLead({
        kind: 'lead',
        source: 'product',
        name: enqName.trim(),
        phone: cleanPhone,
        email: enqEmail.trim(),
        company: enqCompany.trim(),
        message: fullMessage,
        page: 'shop',
        website: '',
      });

      if (res.ok) {
        setEnqRef(res.ref || '');
        setEnqSubmitted(true);
      } else {
        setEnqError(getFriendlyErrorMessage(res.error));
      }
    } catch (err: any) {
      setEnqError(getFriendlyErrorMessage(err?.message));
    } finally {
      setIsSubmittingEnq(false);
    }
  };

  return (
    <div className="w-full bg-[#f8f9ff] py-10">
      <SEO
        title="Enterprise & Commercial Hardware Store | IT Kingdom Bengaluru"
        description="Browse certified laptops, workstations, network switches, and commercial IT accessories with official 18% GST input credit tax invoices."
        canonicalPath="/shop"
      />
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
              Genuine commercial hardware catalog with official GST tax invoices for seamless 18% input tax credit.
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
              <span>
                Added to Hardware Quote: <strong>{addedToast}</strong>
              </span>
            </div>
            <button
              onClick={onOpenCart}
              className="bg-white text-[#0059bb] text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer"
            >
              View Cart
            </button>
          </div>
        )}

        {/* Category Filter Pills (Scrollable on mobile) */}
        {categories.length > 1 && (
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
        )}

        {/* Search and Sort Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#e5eeff] shadow-sm">
          <div className="relative w-full sm:w-80">
            <span className="material-symbols-outlined absolute left-3 top-2 text-[18px] text-[#717786]">
              search
            </span>
            <input
              type="text"
              placeholder="Search products by name, code or description..."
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

        {/* Loading State */}
        {isLoading ? (
          <div className="text-center py-20 space-y-3">
            <span className="material-symbols-outlined text-[36px] text-[#0059bb] animate-spin">
              progress_activity
            </span>
            <p className="text-xs text-[#414754]">Loading live hardware repository...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Clear Empty State (Required) */
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-[#e5eeff] shadow-sm max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#eff4ff] text-[#0059bb] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[32px]">inventory_2</span>
            </div>
            <h3 className="font-headline font-bold text-xl text-[#0b1c30]">
              No Products Currently Available
            </h3>
            <p className="text-xs text-[#414754] leading-relaxed max-w-md mx-auto">
              There are currently no items listed in our live hardware store catalog. For custom procurement, server quotes, or bulk laptop orders, contact our Bengaluru commercial desk directly.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={getWhatsAppFallbackUrl('Hi IT Kingdom, I would like to inquire about hardware availability and custom quotes.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
                <span>Contact Hardware Desk on WhatsApp</span>
              </a>
              <a
                href="tel:09535244594"
                className="inline-flex items-center gap-2 bg-[#0059bb] text-white px-5 py-2.5 rounded-lg text-xs font-bold hover:bg-[#004493] transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">call</span>
                <span>Call 095352 44594</span>
              </a>
            </div>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p, idx) => {
              const price = Number(p.price) || 0;
              const exGst = Math.round(price / 1.18);
              const gstCredit = price - exGst;

              return (
                <div
                  key={p.code || `${p.name}-${idx}`}
                  className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Top Bar: Code & Category */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>{p.code || 'IN STOCK'}</span>
                      </span>
                      <span className="text-[10px] font-semibold text-[#49607e] bg-[#eff4ff] px-2 py-0.5 rounded">
                        {p.category}
                      </span>
                    </div>

                    {/* Image / Icon Banner */}
                    {p.image ? (
                      <div className="w-full h-44 rounded-lg overflow-hidden bg-slate-100 mb-3 flex items-center justify-center">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-[#dce9ff] text-[#0059bb] flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[22px]">devices</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0059bb]">
                            {p.category}
                          </span>
                        </div>
                      </div>
                    )}

                    <h3 className="font-headline font-bold text-sm text-[#0b1c30] leading-snug line-clamp-2 mb-2">
                      {p.name}
                    </h3>

                    {/* Description */}
                    {p.description && (
                      <p className="text-xs text-[#414754] leading-relaxed line-clamp-3 mb-3 bg-[#eff4ff] p-2.5 rounded-lg border border-[#dce9ff]">
                        {p.description}
                      </p>
                    )}
                  </div>

                  {/* Pricing & Actions */}
                  <div className="pt-3 border-t border-[#e5eeff] space-y-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-headline font-extrabold text-xl text-[#0b1c30]">
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {showGstBreakdown && (
                        <div className="text-[11px] text-[#0059bb] mt-0.5">
                          Base: <strong>₹{exGst.toLocaleString('en-IN')}</strong> + 18% GST (Tax Credit: ₹
                          {gstCredit.toLocaleString('en-IN')})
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
                      <button
                        onClick={() => handleOpenEnquiry(p)}
                        className="bg-[#213145] hover:bg-[#0b1c30] text-white py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">chat_bubble_outline</span>
                        <span>Enquire</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Product Lead Modal */}
        {enquiryProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl border border-[#e5eeff] w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-[#213145] text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#ffdbd0]">shopping_bag</span>
                  <h3 className="font-headline font-bold text-sm">Product Inquiry: {enquiryProduct.name}</h3>
                </div>
                <button
                  onClick={handleCloseEnquiry}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>

              <div className="p-5 overflow-y-auto">
                {enqSubmitted ? (
                  <div className="text-center py-6 space-y-3">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <span className="material-symbols-outlined text-[28px]">check_circle</span>
                    </div>
                    <h4 className="font-headline font-bold text-base text-[#0b1c30]">Inquiry Dispatched!</h4>
                    {enqRef && (
                      <div className="text-xs font-mono font-bold text-emerald-800">
                        Reference Number: {enqRef}
                      </div>
                    )}
                    <p className="text-xs text-[#414754]">
                      Our hardware team will contact {enqPhone} regarding availability and GST quotation for {enquiryProduct.name}.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={handleCloseEnquiry}
                        className="bg-[#0059bb] text-white px-5 py-2 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitEnquiry} className="space-y-3">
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

                    {enqError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs space-y-1">
                        <div className="font-bold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px] text-red-600">error</span>
                          <span>{enqError}</span>
                        </div>
                        <a
                          href={getWhatsAppFallbackUrl(
                            `Hi IT Kingdom, I have an inquiry for ${enquiryProduct.name}: ${enqError}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#25D366] font-bold hover:underline"
                        >
                          <span>Ask on WhatsApp (919620969619) →</span>
                        </a>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Your Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={enqName}
                          onChange={(e) => setEnqName(e.target.value)}
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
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
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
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
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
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
                          className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0b1c30] uppercase mb-1">Message</label>
                      <textarea
                        rows={2}
                        value={enqMessage}
                        onChange={(e) => setEnqMessage(e.target.value)}
                        className="w-full bg-[#eff4ff] border border-slate-200 rounded px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleCloseEnquiry}
                        className="px-4 py-2 rounded text-xs font-semibold border border-slate-300 text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingEnq}
                        className="bg-[#0059bb] hover:bg-[#004493] disabled:bg-slate-400 text-white px-5 py-2 rounded text-xs font-bold cursor-pointer flex items-center gap-1.5"
                      >
                        {isSubmittingEnq ? (
                          <>
                            <span className="material-symbols-outlined text-[16px] animate-spin">
                              progress_activity
                            </span>
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Lead</span>
                            <span className="material-symbols-outlined text-[16px]">send</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
