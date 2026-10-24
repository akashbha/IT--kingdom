import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Tag,
  Laptop,
  HardDrive,
  Cpu,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
  Save,
  Image as ImageIcon,
  AlertTriangle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { AdminContentProduct } from '../../services/sheetService';
import { PRIMARY_SHOP_CATEGORIES, categorySlugToLabel, categoryLabelToSlug } from '../../lib/productUtils';

interface DashboardProductsViewProps {
  products: AdminContentProduct[];
  onSaveProduct: (product: {
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    description: string;
    image: string;
    code: string;
    price?: number;
    salePrice?: number;
    isSaleActive?: boolean;
    saleBadge?: string;
    discountPercent?: number;
  }) => Promise<void>;
  onDeleteProduct?: (product: AdminContentProduct) => Promise<void>;
  onTogglePublish?: (product: AdminContentProduct, active: boolean) => Promise<void>;
  onSeedDemoProducts?: () => Promise<void>;
  onRemoveDemoProducts?: () => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardProductsView: React.FC<DashboardProductsViewProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct,
  onTogglePublish,
  onSeedDemoProducts,
  onRemoveDemoProducts,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState<AdminContentProduct | null>(null);
  const [validationError, setValidationError] = useState('');
  const itemsPerPage = 8;

  // Product editor modal state
  const [isEditing, setIsEditing] = useState(false);
  const [editingDraft, setEditingDraft] = useState<{
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    description: string;
    image: string;
    code: string;
    price?: string;
    salePrice?: string;
    isSaleActive?: boolean;
    saleBadge?: string;
  }>({
    active: true,
    name: '',
    category: 'IT Accessories',
    description: '',
    image: '',
    code: '',
    price: '',
    salePrice: '',
    isSaleActive: false,
    saleBadge: 'LIMITED DEAL',
  });

  // Extract unique categories, ensuring 4 primary categories are always included
  const categories = useMemo(() => {
    const set = new Set<string>();
    PRIMARY_SHOP_CATEGORIES.forEach((c) => set.add(c.label));
    products.forEach((p) => {
      if (p.category) {
        set.add(categorySlugToLabel(p.category));
      }
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const pCat = categorySlugToLabel(p.category || '');
      const matchesCat =
        categoryFilter === 'All' ||
        pCat.toLowerCase() === categoryFilter.toLowerCase() ||
        (p.category || '').toLowerCase() === categoryFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.code || '').toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, searchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenNew = () => {
    setValidationError('');
    setEditingDraft({
      active: true,
      name: '',
      category: 'IT Accessories',
      description: '',
      image: '',
      code: `ITK-PRD-${Math.floor(1000 + Math.random() * 9000)}`,
      price: '',
      salePrice: '',
      isSaleActive: false,
      saleBadge: 'LIMITED DEAL',
    });
    setIsEditing(true);
  };

  const handleOpenEdit = (p: AdminContentProduct) => {
    setValidationError('');
    setEditingDraft({
      row: p.row,
      expect: p.name,
      active: Boolean(p.active),
      name: p.name || '',
      category: categorySlugToLabel(p.category || 'IT Accessories'),
      description: p.description || '',
      image: p.image || '',
      code: p.code || '',
      price: (p as any).price !== undefined && (p as any).price !== null ? String((p as any).price) : '',
      salePrice: (p as any).salePrice !== undefined && (p as any).salePrice !== null ? String((p as any).salePrice) : '',
      isSaleActive: Boolean((p as any).isSaleActive),
      saleBadge: (p as any).saleBadge || 'LIMITED DEAL',
    });
    setIsEditing(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!editingDraft.name.trim() || editingDraft.name.trim().length < 2) {
      setValidationError('Product title must be at least 2 characters.');
      return;
    }

    if (!editingDraft.code.trim()) {
      setValidationError('SKU / Product Code is required.');
      return;
    }

    if (editingDraft.isSaleActive) {
      if (!editingDraft.salePrice || isNaN(Number(editingDraft.salePrice)) || Number(editingDraft.salePrice) <= 0) {
        setValidationError('Please enter a valid discounted sale price.');
        return;
      }
      if (editingDraft.price && Number(editingDraft.salePrice) >= Number(editingDraft.price)) {
        setValidationError('Sale price must be lower than the original price.');
        return;
      }
    }

    const priceNum = editingDraft.price ? Number(editingDraft.price) : undefined;
    const salePriceNum = editingDraft.salePrice ? Number(editingDraft.salePrice) : undefined;
    const isSale = Boolean(editingDraft.isSaleActive);
    const discountPercent = (priceNum && salePriceNum && priceNum > salePriceNum)
      ? Math.round(((priceNum - salePriceNum) / priceNum) * 100)
      : undefined;

    await onSaveProduct({
      ...editingDraft,
      price: priceNum,
      salePrice: isSale ? salePriceNum : undefined,
      isSaleActive: isSale,
      saleBadge: isSale ? (editingDraft.saleBadge || 'SALE') : undefined,
      discountPercent: isSale ? discountPercent : undefined,
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] dark:text-white flex items-center gap-2">
              <Package className="size-5 text-emerald-600 dark:text-emerald-400" />
              <span>Products &amp; Hardware Inventory</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Manage assembled desktops, refurbished systems, genuine accessories, and branded hardware.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onSeedDemoProducts && (
              <button
                type="button"
                onClick={onSeedDemoProducts}
                disabled={actionInProgress['seed-demo-products']}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Seed standard demo hardware products"
              >
                <Package className="size-3.5 text-blue-600 dark:text-blue-400" />
                <span>{actionInProgress['seed-demo-products'] ? 'Seeding...' : 'Seed Demo Data'}</span>
              </button>
            )}

            {onRemoveDemoProducts && (
              <button
                type="button"
                onClick={onRemoveDemoProducts}
                disabled={actionInProgress['remove-demo-products']}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 border border-slate-200 dark:border-[#223552] text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Remove demo products (identified by DEMO- prefix)"
              >
                <Trash2 className="size-3.5 text-rose-500 dark:text-rose-400" />
                <span>{actionInProgress['remove-demo-products'] ? 'Removing...' : 'Clear Demo'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenNew}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search hardware by title, category, SKU code, or specs..."
              className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-[#18263e] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#203452]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {paginatedProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 shadow-xs">
          <Package className="size-10 mx-auto mb-3 text-slate-400 dark:text-slate-500" />
          <h3 className="text-sm font-bold text-[#0b1c30] dark:text-white">No products found</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Try adjusting your search query or add a new hardware product item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedProducts.map((p) => {
            const mappedCat = categorySlugToLabel(p.category || '');
            return (
              <div
                key={p.row || p.code}
                className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] hover:border-slate-300 dark:hover:border-[#2a3e5c] rounded-2xl p-4 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Image / Icon container */}
                  <div className="w-full h-36 rounded-xl bg-slate-50 dark:bg-[#0b111e] border border-slate-200 dark:border-[#1e2d42] overflow-hidden flex items-center justify-center relative mb-3 group-hover:border-emerald-500/50 transition-colors">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-contain p-2"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Laptop className="size-10 text-slate-400" />
                    )}

                    <button
                      type="button"
                      onClick={() => onTogglePublish && onTogglePublish(p, !p.active)}
                      title={p.active ? 'Click to deactivate / unpublish' : 'Click to activate / publish'}
                      className={`absolute top-2 right-2 px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase border cursor-pointer transition-colors ${
                        p.active
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950/80'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-950/80'
                      }`}
                    >
                      {p.active ? 'Active' : 'Inactive'}
                    </button>

                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-white/90 dark:bg-[#111a2c]/90 backdrop-blur-xs text-slate-800 dark:text-slate-200 text-[10px] font-mono border border-slate-200 dark:border-[#1e2d42] shadow-2xs truncate max-w-[160px]">
                      {mappedCat}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      <span>{p.code || 'SKU-PENDING'}</span>
                      <span>Row {p.row}</span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#0b1c30] dark:text-white line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {p.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {p.description || 'Enterprise hardware unit verified with QC diagnostics.'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-[#1e2d42] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block">
                      {(p as any).isSaleActive ? 'Promo Price' : (p as any).price ? 'Price' : 'Inquiry'}
                    </span>
                    {(p as any).isSaleActive && (p as any).salePrice ? (
                      <div className="flex flex-col">
                        <span className="text-xs sm:text-sm font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                          ₹{Number((p as any).salePrice).toLocaleString('en-IN')}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] line-through text-slate-400 font-mono">
                            ₹{Number((p as any).price || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[9px] font-bold text-rose-600 dark:text-rose-400">
                            {(p as any).saleBadge || 'SALE'}
                          </span>
                        </div>
                      </div>
                    ) : (p as any).price ? (
                      <span className="text-xs sm:text-sm font-extrabold text-[#0b1c30] dark:text-white font-mono">
                        ₹{Number((p as any).price).toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span className="text-xs sm:text-sm font-extrabold text-[#0b1c30] dark:text-white font-mono">
                        Quote on Request
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setProductToDelete(p)}
                      title="Delete product item"
                      className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5 text-rose-600 dark:text-rose-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-[#223552] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Edit2 className="size-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredProducts.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-[#1e2d42] rounded-2xl text-xs text-slate-600 dark:text-slate-400 shadow-xs">
          <div>
            Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of{' '}
            {filteredProducts.length} items
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-2.5 font-mono text-[#0b1c30] dark:text-white font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] disabled:opacity-30 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#223552] cursor-pointer transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Product Edit / Create Modal */}
      {isEditing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/75 dark:bg-[#142034]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Package className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                    {editingDraft.row ? 'Edit Product Item' : 'Create New Hardware Product'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Product catalog updates persist directly to sheet and live frontend store.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg cursor-pointer transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              {validationError && (
                <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Product Name / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, name: e.target.value })}
                    placeholder="e.g. Dell Latitude 7420 (i7 11th Gen, 16GB, 512GB NVMe)"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Primary Shop Category *
                  </label>
                  <select
                    value={categorySlugToLabel(editingDraft.category)}
                    onChange={(e) => setEditingDraft({ ...editingDraft, category: e.target.value })}
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-semibold"
                  >
                    <option value="Assembled Desktop">Assembled Desktop (Custom Rig)</option>
                    <option value="Refurbished">Refurbished (Certified Systems)</option>
                    <option value="IT Accessories">IT Accessories (Spares &amp; Upgrades)</option>
                    <option value="Branded Laptop/Desktop">Branded Laptop/Desktop (OEM)</option>
                  </select>
                  <datalist id="category-suggestions">
                    <option value="Assembled Desktop" />
                    <option value="Refurbished" />
                    <option value="IT Accessories" />
                    <option value="Branded Laptop/Desktop" />
                  </datalist>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    SKU / Tracking Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.code}
                    onChange={(e) => setEditingDraft({ ...editingDraft, code: e.target.value })}
                    placeholder="e.g. ITK-PRD-1001"
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Cover Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingDraft.image}
                      onChange={(e) => setEditingDraft({ ...editingDraft, image: e.target.value })}
                      placeholder="https://images.unsplash.com/... or leave blank for icon fallback"
                      className="flex-1 bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                    {editingDraft.image && (
                      <div className="size-8 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 shrink-0 flex items-center justify-center">
                        <img
                          src={editingDraft.image}
                          alt="preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Description &amp; Hardware Specs
                  </label>
                  <textarea
                    rows={3}
                    value={editingDraft.description}
                    onChange={(e) => setEditingDraft({ ...editingDraft, description: e.target.value })}
                    placeholder="Enter specifications, warranty duration, grade condition, and included components..."
                    className="w-full bg-white dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl p-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                {/* Promotional Discount / Pricing Section */}
                <div className="col-span-2 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0b111e] border border-slate-200 dark:border-[#1e2d42] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0b1c30] dark:text-white flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-rose-500" />
                      <span>Promotional Discount / Sale Pricing</span>
                    </span>
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingDraft.isSaleActive)}
                        onChange={(e) => setEditingDraft({ ...editingDraft, isSaleActive: e.target.checked })}
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">Enable Sale Price</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                        Regular Base Price (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editingDraft.price || ''}
                        onChange={(e) => setEditingDraft({ ...editingDraft, price: e.target.value })}
                        placeholder="e.g. 45000"
                        className="w-full bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                    </div>

                    {editingDraft.isSaleActive && (
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-rose-600 dark:text-rose-400 tracking-wider mb-1">
                          Discounted Sale Price (₹) *
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={editingDraft.salePrice || ''}
                          onChange={(e) => setEditingDraft({ ...editingDraft, salePrice: e.target.value })}
                          placeholder="e.g. 39999"
                          className="w-full bg-white dark:bg-[#111a2c] border border-rose-300 dark:border-rose-900/60 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                        />
                      </div>
                    )}

                    {editingDraft.isSaleActive && (
                      <div className="col-span-2">
                        <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1">
                          Promotional Badge Text
                        </label>
                        <input
                          type="text"
                          value={editingDraft.saleBadge || ''}
                          onChange={(e) => setEditingDraft({ ...editingDraft, saleBadge: e.target.value })}
                          placeholder="e.g. LIMITED DEAL, FESTIVE OFFER"
                          className="w-full bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-span-2 flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingDraft.active}
                      onChange={(e) => setEditingDraft({ ...editingDraft, active: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="font-medium">Active in Public Shop</span>
                  </label>

                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Saves directly to Sheet tab
                  </span>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/75 dark:bg-[#142034] flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <div>
                  {editingDraft.row && onDeleteProduct && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        const target = products.find(
                          (x) =>
                            x.row === editingDraft.row ||
                            x.code === editingDraft.code ||
                            x.name === editingDraft.name
                        );
                        if (target) setProductToDelete(target);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete Product</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1e2d42] hover:bg-slate-200 dark:hover:bg-[#283b54] text-slate-700 dark:text-slate-200 font-semibold border border-slate-200 dark:border-[#2b3e58] cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionInProgress['save-product']}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 text-white font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <Save className="size-4" />
                    <span>{actionInProgress['save-product'] ? 'Saving...' : 'Save Product'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Delete Confirmation Modal */}
      {productToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !actionInProgress['delete-product']) {
              setProductToDelete(null);
            }
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white">
                  Confirm Hardware Deletion
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This action removes the hardware unit from the catalog.
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-[#0b111e] rounded-xl border border-slate-200 dark:border-[#1e2d42] text-xs space-y-1">
              <div className="font-bold text-[#0b1c30] dark:text-white line-clamp-1">
                {productToDelete.name}
              </div>
              <div className="font-mono text-slate-500 dark:text-slate-400 text-[11px]">
                {productToDelete.code} · Category: {productToDelete.category}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Are you sure you want to delete this hardware product? The row will be marked or removed from your Google Sheet.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#1e2d42]">
              <button
                type="button"
                disabled={actionInProgress['delete-product']}
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#18263e] hover:bg-slate-200 dark:hover:bg-[#203452] text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
              >
                Keep Product
              </button>
              <button
                type="button"
                disabled={actionInProgress['delete-product']}
                onClick={async () => {
                  if (onDeleteProduct) {
                    await onDeleteProduct(productToDelete);
                    setProductToDelete(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="size-3.5" />
                <span>{actionInProgress['delete-product'] ? 'Deleting...' : 'Yes, Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
