import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  Edit2,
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
  actionInProgress: Record<string, boolean>;
}

export const DashboardProductsView: React.FC<DashboardProductsViewProps> = ({
  products,
  onSaveProduct,
  actionInProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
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
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <Package className="size-5 text-emerald-400" />
              <span>Products &amp; Hardware Inventory</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Refurbished MacBooks, enterprise workstations, NVMe spares, and networking gear.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenNew}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-[#182a45]">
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
              className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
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
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#102038] text-slate-400 hover:text-white hover:bg-[#162c4d]'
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
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-12 text-center text-slate-400 shadow-lg">
          <Package className="size-10 mx-auto mb-3 text-slate-500" />
          <h3 className="text-sm font-bold text-white">No products found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search query or add a new hardware product item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedProducts.map((p) => (
            <div
              key={p.row}
              className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#2b4c7c] rounded-2xl p-4 shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Image / Icon container */}
                <div className="w-full h-36 rounded-xl bg-[#091526] border border-[#172a44] overflow-hidden flex items-center justify-center relative mb-3 group-hover:border-[#0059bb]/50 transition-colors">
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
                    <Laptop className="size-10 text-slate-600" />
                  )}

                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded-full uppercase border ${
                      p.active
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                        : 'bg-red-950/80 text-red-300 border-red-500/40'
                    }`}
                  >
                    {p.active ? 'Active' : 'Inactive'}
                  </span>

                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono">
                    {p.category || 'General'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1 group-hover:text-blue-300 transition-colors">
                    {p.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {p.description || 'Enterprise hardware unit verified with QC diagnostics.'}
                  </p>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-[#182a45] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Price
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-white font-mono">
                    {p.price || 'Call for price'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(p)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#142847] hover:bg-[#1b3560] text-slate-200 hover:text-white border border-[#23426e] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="size-3" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredProducts.length > itemsPerPage && (
        <div className="flex items-center justify-between p-4 bg-[#0b1c34] border border-[#1e3455] rounded-2xl text-xs text-slate-400 shadow-md">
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
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 text-slate-300 border border-[#203b68]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-2.5 font-mono text-white font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-[#11233e] hover:bg-[#183158] disabled:opacity-30 text-slate-300 border border-[#203b68]"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditing(false);
          }}
        >
          <div className="w-full max-w-xl bg-[#0b1c34] border border-[#233a5e] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 sm:p-5 border-b border-[#1e3455] flex items-center justify-between bg-[#081528]">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center">
                  <Package className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {editingDraft.row ? 'Edit Product Item' : 'Create New Hardware Product'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Product catalog updates persist directly to sheet and live frontend store.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Product Name / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDraft.name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, name: e.target.value })}
                    placeholder="e.g. Dell Latitude 7420 (i7 11th Gen, 16GB, 512GB NVMe)"
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editingDraft.category}
                    onChange={(e) => setEditingDraft({ ...editingDraft, category: e.target.value })}
                    placeholder="Laptops, MacBooks, Storage..."
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Price (₹ or display string)
                  </label>
                  <input
                    type="text"
                    value={editingDraft.price}
                    onChange={(e) => setEditingDraft({ ...editingDraft, price: e.target.value })}
                    placeholder="₹42,500 or Call for price"
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    value={editingDraft.image}
                    onChange={(e) => setEditingDraft({ ...editingDraft, image: e.target.value })}
                    placeholder="https://images.unsplash.com/... or leave blank"
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">
                    Description &amp; Hardware Specs
                  </label>
                  <textarea
                    rows={3}
                    value={editingDraft.description}
                    onChange={(e) => setEditingDraft({ ...editingDraft, description: e.target.value })}
                    placeholder="Enter specs, warranty duration, Grade condition, and included accessories..."
                    className="w-full bg-[#081528] border border-[#203759] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editingDraft.active}
                      onChange={(e) => setEditingDraft({ ...editingDraft, active: e.target.checked })}
                      className="rounded border-[#203759] bg-[#081528] text-emerald-500"
                    />
                    <span>Active in Public Shop</span>
                  </label>
                </div>
              </div>

              <div className="p-4 border-t border-[#1e3455] bg-[#081528] flex items-center justify-between -mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-[#142847] text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionInProgress['save-product']}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold flex items-center gap-2"
                >
                  <Save className="size-4" />
                  <span>{actionInProgress['save-product'] ? 'Saving...' : 'Save Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardProductsView;
