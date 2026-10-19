import React, { useState, useMemo } from 'react';
import {
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Plus,
  Minus,
  RefreshCw,
  History,
  Boxes,
  ShieldAlert,
  CheckCircle2,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { ProductItem, StockMovement } from '../../data/mockData';

export interface DashboardInventoryViewProps {
  products: ProductItem[];
  movements: StockMovement[];
  onAdjustStock: (
    productId: string,
    delta: number,
    reason: StockMovement['reason'],
    notes: string
  ) => Promise<{ success: boolean; error?: string }>;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const DashboardInventoryView: React.FC<DashboardInventoryViewProps> = ({
  products,
  movements,
  onAdjustStock,
  onRefresh,
  isRefreshing = false,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'levels' | 'movements'>('levels');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Adjustment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add');
  const [adjustQty, setAdjustQty] = useState(1);
  const [adjustReason, setAdjustReason] = useState<StockMovement['reason']>('PROCUREMENT');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  // Inventory Metrics
  const metrics = useMemo(() => {
    let totalItems = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    products.forEach((p) => {
      const qty = p.stockQuantity ?? 0;
      const threshold = p.lowStockThreshold ?? 3;
      totalItems += qty;
      if (qty === 0) {
        outOfStockCount++;
      } else if (qty <= threshold) {
        lowStockCount++;
      }
    });

    return {
      totalSkus: products.length,
      totalUnits: totalItems,
      lowStockCount,
      outOfStockCount,
    };
  }, [products]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        searchQuery === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;

      const isLow = (p.stockQuantity ?? 0) <= (p.lowStockThreshold ?? 3);
      const matchLowStock = !onlyLowStock || isLow;

      return matchSearch && matchCategory && matchLowStock;
    });
  }, [products, searchQuery, categoryFilter, onlyLowStock]);

  const handleOpenAdjustModal = (product?: ProductItem) => {
    setSelectedProduct(product || products[0] || null);
    setAdjustType('add');
    setAdjustQty(1);
    setAdjustReason('PROCUREMENT');
    setAdjustNotes('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (adjustQty <= 0) {
      setModalError('Quantity must be greater than zero.');
      return;
    }

    const delta = adjustType === 'add' ? adjustQty : -adjustQty;
    const currentQty = selectedProduct.stockQuantity ?? 0;

    if (adjustType === 'deduct' && currentQty + delta < 0) {
      setModalError(`Cannot deduct ${adjustQty} units. Current stock is only ${currentQty}.`);
      return;
    }

    setIsSubmitting(true);
    setModalError(null);

    try {
      const res = await onAdjustStock(selectedProduct.id, delta, adjustReason, adjustNotes);
      if (res.success) {
        setIsModalOpen(false);
      } else {
        setModalError(res.error || 'Failed to update inventory on server.');
      }
    } catch (err: any) {
      setModalError(err?.message || 'Network error occurred while updating inventory.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#0b1c30]">Hardware Inventory & Stock Control</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Verified Stock
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time warehouse allocations, manage bench stock, and log audited movements.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAdjustModal()}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-[#004596] hover:from-blue-700 hover:to-[#003c82] rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Adjust Stock</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total SKUs</span>
            <Boxes className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#0b1c30]">{metrics.totalSkus}</div>
          <div className="text-[11px] text-slate-500 mt-1">Active hardware catalog listings</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Physical Units</span>
            <Package className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#0b1c30]">{metrics.totalUnits}</div>
          <div className="text-[11px] text-slate-500 mt-1">Across all 5 Bengaluru hubs</div>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border shadow-xs transition-all ${metrics.lowStockCount > 0 ? 'bg-amber-50/60 border-amber-300' : 'bg-white border-slate-200/80'}`}>
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Low Stock Warnings</span>
            <AlertTriangle className={`size-4 ${metrics.lowStockCount > 0 ? 'text-amber-600 animate-bounce' : 'text-slate-400'}`} />
          </div>
          <div className="text-2xl font-bold text-amber-900">{metrics.lowStockCount}</div>
          <div className="text-[11px] text-amber-700/80 mt-1">Items at or below reorder threshold</div>
        </div>

        <div className={`p-4 sm:p-5 rounded-2xl border shadow-xs transition-all ${metrics.outOfStockCount > 0 ? 'bg-rose-50/60 border-rose-300' : 'bg-white border-slate-200/80'}`}>
          <div className="flex items-center justify-between text-rose-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Out of Stock</span>
            <ShieldAlert className="size-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold text-rose-900">{metrics.outOfStockCount}</div>
          <div className="text-[11px] text-rose-700/80 mt-1">Requiring vendor procurement</div>
        </div>
      </div>

      {/* Subtab Toggle */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('levels')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'levels'
                ? 'bg-[#0b1c30] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Boxes className="size-3.5" />
            <span>Live Stock Levels ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('movements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === 'movements'
                ? 'bg-[#0b1c30] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <History className="size-3.5" />
            <span>Stock Movement History ({movements.length})</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: LIVE STOCK LEVELS */}
      {activeSubTab === 'levels' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Filters Bar */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="size-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by product name, SKU, brand..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-[#0b1c30] focus:outline-none focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 px-3 py-1.5 rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyLowStock}
                  onChange={(e) => setOnlyLowStock(e.target.checked)}
                  className="size-3.5 rounded text-blue-600 border-slate-300 focus:ring-0"
                />
                <span>Low Stock Only</span>
              </label>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Product Details</th>
                  <th className="py-3 px-4">SKU Code</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">In Stock</th>
                  <th className="py-3 px-4 text-center">Threshold</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Hub Allocation</th>
                  <th className="py-3 px-4 text-right">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <img
                        src="/assets/admin/empty-state.svg"
                        alt="No inventory"
                        className="size-32 mx-auto mb-3 opacity-80"
                      />
                      <p className="font-semibold text-slate-600">No matching products found</p>
                      <p className="text-xs text-slate-400 mt-1">Try adjusting search filters or reorder criteria</p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const qty = p.stockQuantity ?? 0;
                    const threshold = p.lowStockThreshold ?? 3;
                    const isOut = qty === 0;
                    const isLow = !isOut && qty <= threshold;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0b1c30]">{p.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {p.brand} • ₹{p.price.toLocaleString()}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {p.sku || `ITK-${p.id.toUpperCase()}`}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{p.category}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-sm">
                          <span
                            className={
                              isOut
                                ? 'text-rose-600 font-extrabold'
                                : isLow
                                ? 'text-amber-600 font-bold'
                                : 'text-slate-800'
                            }
                          >
                            {qty}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center text-slate-400 font-mono">
                          {threshold}
                        </td>
                        <td className="py-3.5 px-4">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                              <span className="size-1.5 rounded-full bg-rose-500" />
                              Out of Stock
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              <span className="size-1.5 rounded-full bg-amber-500" />
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              Healthy
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {p.hubLocation || 'Bengaluru Central'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              title="Deduct 1 unit"
                              onClick={() => {
                                setSelectedProduct(p);
                                setAdjustType('deduct');
                                setAdjustQty(1);
                                setAdjustReason('BENCH_CONSUMED');
                                setAdjustNotes('Rapid bench consumption');
                                setIsModalOpen(true);
                              }}
                              disabled={qty <= 0}
                              className="size-7 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 flex items-center justify-center cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Add 1 unit"
                              onClick={() => {
                                setSelectedProduct(p);
                                setAdjustType('add');
                                setAdjustQty(1);
                                setAdjustReason('PROCUREMENT');
                                setAdjustNotes('Stock intake');
                                setIsModalOpen(true);
                              }}
                              className="size-7 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 flex items-center justify-center cursor-pointer transition-all"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 2: STOCK MOVEMENT HISTORY */}
      {activeSubTab === 'movements' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <div className="text-xs font-semibold text-slate-700">
              Audit-Verified Stock Movement Ledger
            </div>
            <div className="text-[11px] text-slate-500">
              {movements.length} total movement events recorded
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4 text-center">Change</th>
                  <th className="py-3 px-4 text-center">Stock Path</th>
                  <th className="py-3 px-4">Reason Code</th>
                  <th className="py-3 px-4">Attributed Staff</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <p className="font-semibold text-slate-600">No stock movements recorded yet</p>
                      <p className="text-xs text-slate-400 mt-1">Adjustments will automatically appear here</p>
                    </td>
                  </tr>
                ) : (
                  movements.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(m.timestamp).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0b1c30]">
                        {m.productName}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">{m.sku}</td>
                      <td className="py-3 px-4 text-center font-bold">
                        <span
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold ${
                            m.delta > 0
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {m.delta > 0 ? (
                            <ArrowUpRight className="size-3" />
                          ) : (
                            <ArrowDownRight className="size-3" />
                          )}
                          {m.delta > 0 ? `+${m.delta}` : m.delta}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">
                        {m.previousStock} &rarr; <span className="font-bold text-slate-800">{m.newStock}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          {m.reason}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{m.adminUser}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] max-w-xs truncate" title={m.notes}>
                        {m.notes || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADJUSTMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                <Boxes className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">Manual Stock Adjustment</h3>
                <p className="text-xs text-slate-500">Update inventory counts with audit logging</p>
              </div>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Target Product
                </label>
                <select
                  value={selectedProduct?.id || ''}
                  onChange={(e) => {
                    const p = products.find((x) => x.id === e.target.value);
                    if (p) setSelectedProduct(p);
                  }}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.stockQuantity ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Action Type
                  </label>
                  <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustType('add');
                        setAdjustReason('PROCUREMENT');
                      }}
                      className={`text-xs font-semibold py-1.5 rounded-lg transition-all cursor-pointer ${
                        adjustType === 'add'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      + Add Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustType('deduct');
                        setAdjustReason('BENCH_CONSUMED');
                      }}
                      className={`text-xs font-semibold py-1.5 rounded-lg transition-all cursor-pointer ${
                        adjustType === 'deduct'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      - Deduct
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Quantity Units
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Adjustment Reason Code
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value as StockMovement['reason'])}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                >
                  <option value="PROCUREMENT">PROCUREMENT (Vendor batch intake)</option>
                  <option value="CUSTOMER_SALE">CUSTOMER_SALE (Direct sales order)</option>
                  <option value="BENCH_CONSUMED">BENCH_CONSUMED (Used in repair ticket)</option>
                  <option value="DAMAGED_RMA">DAMAGED_RMA (Defective or OEM return)</option>
                  <option value="STOCKTAKE_ADJUSTMENT">STOCKTAKE_ADJUSTMENT (Cycle count reconciliation)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Audit Notes / Reference Token
                </label>
                <input
                  type="text"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="e.g. PO-8921 / Token ITK-BLR-84920"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Recording Movement...' : 'Apply Stock Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
