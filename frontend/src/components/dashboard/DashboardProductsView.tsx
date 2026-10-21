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
} from 'lucide-react';
import { AdminContentProduct } from '../../services/sheetService';

interface DashboardProductsViewProps {
  products: AdminContentProduct[];
  onSaveProduct: (product: {
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  }) => Promise<void>;
  onDeleteProduct?: (product: AdminContentProduct) => Promise<void>;
  onTogglePublish?: (product: AdminContentProduct, active: boolean) => Promise<void>;
  actionInProgress: Record<string, boolean>;
}

export const DashboardProductsView: React.FC<DashboardProductsViewProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct,
  onTogglePublish,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState<AdminContentProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const itemsPerPage = 8;

  // Product editor modal state
  const [isEditing, setIsEditing] = useState(false);
  const [editingDraft, setEditingDraft] = useState<{
    row?: number;
    expect?: string;
    active: boolean;
    name: string;
    category: string;
    price: string;
    description: string;
    image: string;
    code: string;
  }>({
    active: true,
    name: '',
    category: 'Laptops',
    price: 'Call for price',
    description: '',
    image: '',
    code: '',
  });

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === 'All' ||
        (p.category || '').toLowerCase() === categoryFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.code || '').toLowerCase().includes(q) ||
        (p.price || '').toLowerCase().includes(q);

      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, searchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenNew = () => {
    setEditingDraft({
      active: true,
      name: '',
      category: 'Laptops',
      price: 'Call for price',
      description: '',
      image: '',
      code: `ITK-PRD-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setIsEditing(true);
  };

  const handleOpenEdit = (p: AdminContentProduct) => {
    setEditingDraft({
      row: p.row,
      expect: p.name,
      active: Boolean(p.active),
      name: p.name || '',
      category: p.category || 'Laptops',
      price: p.price || '',
      description: p.description || '',
      image: p.image || '',
      code: p.code || '',
    });
    setIsEditing(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft.name.trim()) return;
    await onSaveProduct(editingDraft);
    setIsEditing(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] flex items-center gap-2">
              <Package className="size-5 text-emerald-600" />
              <span>Products &amp; Hardware Inventory</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Commercial laptops, enterprise workstations, NVMe spares, and networking gear.
            </p>
          </div>

          <div className="flex items-center gap-2">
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
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100">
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
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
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
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 shadow-xs">
          <Package className="size-10 mx-auto mb-3 text-slate-400" />
          <h3 className="text-sm font-bold text-[#0b1c30]">No products found</h3>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your search query or add a new hardware product item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedProducts.map((p) => (
            <div
              key={p.row}
              className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Image / Icon container */}
                <div className="w-full h-36 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center relative mb-3 group-hover:border-emerald-500/50 transition-colors">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover"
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
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {p.active ? 'Active' : 'Inactive'}
                  </button>

                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-slate-800 text-[10px] font-mono border border-slate-200 shadow-2xs">
                    {p.category || 'General'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[#0b1c30] line-clamp-1 group-hover:text-emerald-700 transition-colors">
                    {p.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {p.description || 'Enterprise hardware unit verified with QC diagnostics.'}
                  </p>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Price
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-[#0b1c30] font-mono">
                    {p.price || 'Call for price'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProductToDelete(p)}
                    title="Delete product item"
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Trash2 className="size-3.5 text-rose-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(p)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Edit2 className="size-3" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredProducts.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-white border border-slate-200/80 rounded-2xl text-xs text-slate-600 shadow-xs">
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
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 border border-slate-200 cursor-pointer transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-2.5 font-mono text-[#0b1c30] font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-700 border border-slate-200 cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/75">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                  <Package className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                    {editingDraft.row ? 'Edit Product Item' : 'Create New Hardware Product'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Product catalog updates persist directly to sheet and live frontend store.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Product Name / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, name: e.target.value })}
                    placeholder="e.g. Dell Latitude 7420 (i7 11th Gen, 16GB, 512GB NVMe)"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    list="product-category-suggestions"
                    value={editingDraft.category}
                    onChange={(e) => setEditingDraft({ ...editingDraft, category: e.target.value })}
                    placeholder="Laptops, SSDs, RAM, Chargers..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                  <datalist id="product-category-suggestions">
                    <option value="Laptops" />
                    <option value="Desktops" />
                    <option value="Solid-State Drives (SSDs)" />
                    <option value="RAM (Memory)" />
                    <option value="Pen Drives & Flash Storage" />
                    <option value="Hard Drives & External Storage" />
                    <option value="Keyboards & Mice" />
                    <option value="Laptop Chargers & Power Adapters" />
                    <option value="Cables, Hubs & Converters" />
                    <option value="Laptop Batteries & Cooling Fans" />
                    <option value="Motherboards & Components" />
                  </datalist>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Price (₹ or display string)
                  </label>
                  <input
                    type="text"
                    value={editingDraft.price}
                    onChange={(e) => setEditingDraft({ ...editingDraft, price: e.target.value })}
                    placeholder="₹42,500 or Call for price"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    value={editingDraft.image}
                    onChange={(e) => setEditingDraft({ ...editingDraft, image: e.target.value })}
                    placeholder="https://images.unsplash.com/... or leave blank"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Description &amp; Hardware Specs
                  </label>
                  <textarea
                    rows={3}
                    value={editingDraft.description}
                    onChange={(e) => setEditingDraft({ ...editingDraft, description: e.target.value })}
                    placeholder="Enter specs, warranty duration, Grade condition, and included accessories..."
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingDraft.active}
                      onChange={(e) => setEditingDraft({ ...editingDraft, active: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600"
                    />
                    <span className="font-medium">Active in Public Shop</span>
                  </label>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50/75 flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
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
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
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
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 cursor-pointer transition-colors"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setProductToDelete(null);
          }}
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c30]">
                  Confirm Hardware Deletion
                </h3>
                <p className="text-xs text-slate-500">
                  This action removes the hardware unit from the catalog.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="text-slate-500 text-[11px]">Hardware product:</div>
              <div className="font-bold text-[#0b1c30] text-sm">{productToDelete.name}</div>
              <div className="flex items-center gap-2 font-mono text-slate-500 text-[10px]">
                <span>SKU: {productToDelete.code}</span>
                <span>·</span>
                <span>Price: {productToDelete.price}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this hardware product? It will be permanently removed from inventory records and immediately taken down from the public online store.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  if (!onDeleteProduct) return;
                  setIsDeleting(true);
                  try {
                    await onDeleteProduct(productToDelete);
                    setProductToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="size-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardProductsView;
