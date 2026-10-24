import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Package,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  X,
  Save,
  Image as ImageIcon,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Laptops',
  'Desktops',
  'CCTV',
  'Networking',
  'RAM & Memory',
  'SSDs & Storage',
  'Keyboards & Mice',
  'Cables & Adapters',
  'Chargers & Power',
  'Computer Spare Parts',
  'Audio & Video',
  'Laptop Essentials',
  'USB & Connectivity',
  'Printers & Printing Supplies',
  'Computer Components',
  'Accessories',
];
const STOCK_OPTIONS = ['In Stock', 'Out of Stock', 'Pre-Order'];

export default function Products({ sessionToken: propToken, onBackToSite }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    category: 'Laptops',
    price: '',
    salePrice: '',
    isSaleActive: false,
    saleBadge: 'LIMITED DEAL',
    condition: 'Refurbished',
    stockStatus: 'In Stock',
    warranty: '1-Year Warranty',
    description: '',
    imageUrl: '',
  });

  // Delete Confirmation state
  const [deleteModalProduct, setDeleteModalProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Active toggle in-flight tracking
  const [togglingIds, setTogglingIds] = useState(new Set());

  const getEffectiveToken = useCallback(() => {
    if (propToken) return propToken;
    try {
      return (
        sessionStorage.getItem('itk_admin_session') ||
        sessionStorage.getItem('itk_token') ||
        ''
      );
    } catch {
      return '';
    }
  }, [propToken]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 4000);
  };

  const fetchAdminProducts = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner('');
    const token = getEffectiveToken();

    try {
      const res = await fetch('/api/admin/products', {
        headers: {
          'Cache-Control': 'no-cache',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error('Unauthorized or session expired. Please log in as admin.');
        }
        throw new Error(`Failed to load products: HTTP ${res.status}`);
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : data.products || [];
      setProducts(list);
    } catch (err) {
      console.error('Error fetching admin products:', err);
      setErrorBanner(err.message || 'Could not load inventory.');
    } finally {
      setIsLoading(false);
    }
  }, [getEffectiveToken]);

  useEffect(() => {
    fetchAdminProducts();
  }, [fetchAdminProducts]);

  // Handle Sort Toggle
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filtered and Sorted Products
  const processedProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((p) => {
        const idMatch = (p.id || '').toLowerCase().includes(q);
        const nameMatch = (p.name || '').toLowerCase().includes(q);
        const catMatch = (p.category || '').toLowerCase().includes(q);
        const descMatch = (p.description || '').toLowerCase().includes(q);
        return idMatch || nameMatch || catMatch || descMatch;
      });
    }

    // Category filter
    if (categoryFilter !== 'All') {
      result = result.filter(
        (p) => (p.category || '').toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sortField === 'name') {
        const nameA = (a.name || '').toLowerCase();
        const nameB = (b.name || '').toLowerCase();
        return sortDirection === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      }
      if (sortField === 'price') {
        const priceA = Number(a.price) || 0;
        const priceB = Number(b.price) || 0;
        return sortDirection === 'asc' ? priceA - priceB : priceB - priceA;
      }
      return 0;
    });

    return result;
  }, [products, searchQuery, categoryFilter, sortField, sortDirection]);

  // Reset page when category or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, searchQuery]);

  const totalPages = Math.ceil(processedProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedProducts.slice(start, start + itemsPerPage);
  }, [processedProducts, currentPage, itemsPerPage]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      name: '',
      category: 'Laptops',
      price: '',
      salePrice: '',
      isSaleActive: false,
      saleBadge: 'LIMITED DEAL',
      condition: 'Refurbished',
      stockStatus: 'In Stock',
      warranty: '1-Year Warranty',
      description: '',
      imageUrl: '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (product) => {
    setIsEditing(true);
    setCurrentId(product.id || product.ID);
    setFormData({
      name: product.name || '',
      category: product.category || 'Laptops',
      price: product.price !== undefined && product.price !== null ? String(product.price) : '',
      salePrice: product.salePrice !== undefined && product.salePrice !== null ? String(product.salePrice) : '',
      isSaleActive: Boolean(product.isSaleActive),
      saleBadge: product.saleBadge || 'LIMITED DEAL',
      condition: product.condition || 'Refurbished',
      stockStatus: product.stockStatus || 'In Stock',
      warranty: product.warranty || '1-Year Warranty',
      description: product.description || '',
      imageUrl: product.imageUrl || product.image || '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Toggle Active State (Instant PATCH API)
  const handleToggleActive = async (product) => {
    const id = product.id || product.ID;
    if (!id || togglingIds.has(id)) return;

    const newActiveState = !product.active;

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id || p.ID === id ? { ...p, active: newActiveState } : p))
    );

    setTogglingIds((prev) => new Set(prev).add(id));
    const token = getEffectiveToken();

    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify({ active: newActiveState }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update status (HTTP ${res.status})`);
      }

      const resData = await res.json();
      if (resData.success && resData.product) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id || p.ID === id ? resData.product : p))
        );
      }

      showToast(
        newActiveState
          ? `"${product.name}" is now visible on shop.`
          : `"${product.name}" is now hidden from shop.`
      );
    } catch (err) {
      console.error('Failed to toggle active status:', err);
      // Revert optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === id || p.ID === id ? { ...p, active: !newActiveState } : p))
      );
      setErrorBanner(`Status update failed: ${err.message}`);
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.category) errors.category = 'Category is required';
    if (formData.price === '' || isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      errors.price = 'Please enter a valid price in INR';
    }
    if (formData.isSaleActive) {
      if (formData.salePrice === '' || isNaN(Number(formData.salePrice)) || Number(formData.salePrice) <= 0) {
        errors.salePrice = 'Please enter a valid discounted sale price';
      } else if (Number(formData.salePrice) >= Number(formData.price)) {
        errors.salePrice = 'Sale price must be lower than original regular price';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Add / Edit Form
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    setErrorBanner('');
    const token = getEffectiveToken();

    const isSale = Boolean(formData.isSaleActive);
    const priceNum = Number(formData.price);
    const salePriceNum = isSale && formData.salePrice !== '' ? Number(formData.salePrice) : null;
    const computedDiscount =
      isSale && salePriceNum && priceNum > salePriceNum
        ? Math.round(((priceNum - salePriceNum) / priceNum) * 100)
        : 0;

    const payload = {
      name: formData.name.trim(),
      category: formData.category,
      price: priceNum,
      salePrice: salePriceNum,
      isSaleActive: isSale,
      saleBadge: formData.saleBadge.trim() || `${computedDiscount}% OFF`,
      discountPercent: computedDiscount,
      condition: formData.condition,
      stockStatus: formData.stockStatus,
      warranty: formData.warranty.trim(),
      description: formData.description.trim(),
      imageUrl: formData.imageUrl.trim(),
    };

    try {
      if (isEditing && currentId) {
        // PATCH /api/admin/products/:id
        const res = await fetch(`/api/admin/products/${encodeURIComponent(currentId)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to update product');
        }

        setProducts((prev) =>
          prev.map((p) => (p.id === currentId || p.ID === currentId ? data.product : p))
        );
        showToast('Product updated successfully');
      } else {
        // POST /api/admin/products
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to create product');
        }

        setProducts((prev) => [data.product, ...prev]);
        showToast('Product added successfully');
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving product:', err);
      setErrorBanner(err.message || 'Error saving product');
    } finally {
      setIsSaving(false);
    }
  };

  // Execute Delete
  const handleConfirmDelete = async () => {
    if (!deleteModalProduct) return;
    const id = deleteModalProduct.id || deleteModalProduct.ID;
    const productName = deleteModalProduct.name;

    setIsDeleting(true);
    setErrorBanner('');
    const token = getEffectiveToken();

    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete product');
      }

      setProducts((prev) => prev.filter((p) => p.id !== id && p.ID !== id));
      showToast(`Deleted "${productName}" from inventory.`);
      setDeleteModalProduct(null);
    } catch (err) {
      console.error('Error deleting product:', err);
      setErrorBanner(`Delete failed: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071324] text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white shadow-xl shadow-black/40 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="size-5 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Breadcrumb */}
      <div className="max-w-7xl mx-auto space-y-6">
        {onBackToSite && (
          <button
            onClick={onBackToSite}
            className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            ← Back to Public Website
          </button>
        )}

        {/* Top Bar: Title, Search, and Brass Add Product Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <Package className="size-6 text-[#cd4811]" />
                Shop Inventory
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300">
                {products.length} Items
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Live Google Sheets write-through mirroring with sub-millisecond memory store cache.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchAdminProducts}
              disabled={isLoading}
              title="Refresh from Google Sheets"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`size-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {/* Brass "+ Add New Product" Button */}
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#cd4811] hover:bg-[#b03d0d] active:scale-95 text-white font-semibold text-sm shadow-md shadow-[#cd4811]/20 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="size-4 stroke-[2.5]" />
              + Add New Product
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {errorBanner && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0 text-rose-400" />
              <span>{errorBanner}</span>
            </div>
            <button
              onClick={() => setErrorBanner('')}
              className="text-rose-400 hover:text-rose-200"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Quick Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 mr-1 flex items-center gap-1">
            <SlidersHorizontal className="size-3.5" /> Filter:
          </span>
          {['All', ...CATEGORY_OPTIONS].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-[#cd4811] text-white shadow-xs'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Data Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 select-none">
                <tr>
                  <th className="py-3.5 px-4 w-16 text-center">Thumb</th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Name</span>
                      {sortField === 'name' ? (
                        sortDirection === 'asc' ? (
                          <ChevronUp className="size-3.5 text-[#cd4811]" />
                        ) : (
                          <ChevronDown className="size-3.5 text-[#cd4811]" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 text-slate-600" />
                      )}
                    </div>
                  </th>
                  <th className="py-3.5 px-4">Category</th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSort('price')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Price (₹)</span>
                      {sortField === 'price' ? (
                        sortDirection === 'asc' ? (
                          <ChevronUp className="size-3.5 text-[#cd4811]" />
                        ) : (
                          <ChevronDown className="size-3.5 text-[#cd4811]" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3 text-slate-600" />
                      )}
                    </div>
                  </th>
                  <th className="py-3.5 px-4">Condition</th>
                  <th className="py-3.5 px-4">Stock Status</th>
                  <th className="py-3.5 px-4 text-center">Active</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {isLoading ? (
                  <tr>
                    <td colSpan="8" className="py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="size-8 border-2 border-[#cd4811] border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm">Loading products from database...</span>
                      </div>
                    </td>
                  </tr>
                ) : processedProducts.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Package className="size-10 text-slate-600 stroke-1" />
                        <span className="font-medium text-slate-300">No products found</span>
                        <span className="text-xs text-slate-500 max-w-sm">
                          {searchQuery
                            ? `No items matching "${searchQuery}". Clear search to view all.`
                            : 'No inventory items currently registered in this section.'}
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((p) => {
                    const id = p.id || p.ID;
                    const isToggling = togglingIds.has(id);
                    const isActive = p.active === true || String(p.Active).toUpperCase() === 'TRUE';
                    const isOutOfStock = (p.stockStatus || '').toLowerCase() === 'out of stock';

                    return (
                      <tr
                        key={id}
                        className="hover:bg-slate-800/50 transition-colors group"
                      >
                        {/* Image Thumb */}
                        <td className="py-3 px-4 text-center">
                          <div className="size-11 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center mx-auto">
                            {p.imageUrl || p.image ? (
                              <img
                                src={p.imageUrl || p.image}
                                alt={p.name}
                                className="size-full object-cover group-hover:scale-105 transition-transform"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                              />
                            ) : null}
                            <span className={`text-slate-600 ${p.imageUrl || p.image ? 'hidden' : ''}`}>
                              <ImageIcon className="size-4" />
                            </span>
                          </div>
                        </td>

                        {/* Name & ID */}
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-100 group-hover:text-blue-400 transition-colors max-w-xs md:max-w-sm line-clamp-1">
                            {p.name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{id}</span>
                            {p.warranty && <span>• {p.warranty}</span>}
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 border border-slate-700/60 text-slate-300">
                            {p.category}
                          </span>
                        </td>

                        {/* Price (₹) */}
                        <td className="py-3 px-4">
                          {p.isSaleActive && p.salePrice && Number(p.salePrice) < Number(p.price) ? (
                            <div className="flex flex-col">
                              <span className="font-mono text-sm font-bold text-rose-400 tracking-tight">
                                ₹{Number(p.salePrice).toLocaleString('en-IN')}
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[11px] line-through text-slate-500">
                                  ₹{Number(p.price || 0).toLocaleString('en-IN')}
                                </span>
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800">
                                  {p.saleBadge || `${Math.round(((Number(p.price) - Number(p.salePrice)) / Number(p.price)) * 100)}% OFF`}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <span className="font-mono text-sm font-bold text-white tracking-tight">
                              ₹{Number(p.price || 0).toLocaleString('en-IN')}
                            </span>
                          )}
                        </td>

                        {/* Condition */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                              (p.condition || '').toLowerCase() === 'new'
                                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                                : 'bg-amber-950/80 text-amber-300 border border-amber-800/80'
                            }`}
                          >
                            {p.condition || 'New'}
                          </span>
                        </td>

                        {/* Stock Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isOutOfStock
                                ? 'bg-rose-950/80 text-rose-300 border border-rose-800/80'
                                : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${
                                isOutOfStock ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'
                              }`}
                            />
                            {p.stockStatus || 'In Stock'}
                          </span>
                        </td>

                        {/* Active Toggle Switch */}
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(p)}
                            disabled={isToggling}
                            title={isActive ? 'Click to hide from shop' : 'Click to show on shop'}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#cd4811] focus:ring-offset-2 focus:ring-offset-slate-900 ${
                              isActive ? 'bg-emerald-600' : 'bg-slate-700'
                            } ${isToggling ? 'opacity-50 cursor-wait' : ''}`}
                            role="switch"
                            aria-checked={isActive}
                          >
                            <span
                              className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                isActive ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>

                        {/* Actions (Edit / Delete) */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              title="Edit Product"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Edit2 className="size-4" />
                            </button>
                            <button
                              onClick={() => setDeleteModalProduct(p)}
                              title="Delete Product"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="size-4" />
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-slate-950/80 border-t border-slate-800 text-xs text-slate-400">
              <div>
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, processedProducts.length)} of{' '}
                {processedProducts.length} products
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-slate-200 transition-colors"
                >
                  Previous
                </button>
                <span className="font-mono text-slate-300 px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-slate-200 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3.2 ADD / EDIT MODAL                                     */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-[#0b1c30] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Package className="size-5 text-[#cd4811]" />
                {isEditing ? `Edit Product (${currentId})` : 'Add New Product'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-4 text-sm">
              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Dell Latitude 7400 Business Ultrabook"
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border text-white placeholder-slate-500 focus:outline-none focus:ring-1 transition-colors ${
                    formErrors.name
                      ? 'border-rose-500 focus:ring-rose-500'
                      : 'border-slate-700 focus:border-[#cd4811] focus:ring-[#cd4811]'
                  }`}
                />
                {formErrors.name && (
                  <p className="text-xs text-rose-400 mt-1">{formErrors.name}</p>
                )}
              </div>

              {/* Grid 1: Category & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price (prefixed with ₹) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Price (₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono font-bold">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="45000"
                      className={`w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-slate-900 border text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-1 transition-colors ${
                        formErrors.price
                          ? 'border-rose-500 focus:ring-rose-500'
                          : 'border-slate-700 focus:border-[#cd4811] focus:ring-[#cd4811]'
                      }`}
                    />
                  </div>
                  {formErrors.price && (
                    <p className="text-xs text-rose-400 mt-1">{formErrors.price}</p>
                  )}
                </div>
              </div>

              {/* Promotional Discount Feature (Approach 1) */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Promotional Discount / Sale Price
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isSaleActive}
                      onChange={(e) => setFormData({ ...formData, isSaleActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
                  </label>
                </div>

                {formData.isSaleActive && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                        Sale Price (₹) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-400 font-mono font-bold">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={formData.salePrice}
                          onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                          placeholder="e.g. 39999"
                          className={`w-full pl-8 pr-3.5 py-2 rounded-xl bg-slate-950 border text-white font-mono focus:outline-none focus:ring-1 transition-colors ${
                            formErrors.salePrice
                              ? 'border-rose-500 focus:ring-rose-500'
                              : 'border-slate-700 focus:border-rose-500 focus:ring-rose-500'
                          }`}
                        />
                      </div>
                      {formErrors.salePrice ? (
                        <p className="text-xs text-rose-400 mt-1">{formErrors.salePrice}</p>
                      ) : formData.price && formData.salePrice && Number(formData.price) > Number(formData.salePrice) ? (
                        <p className="text-[11px] text-emerald-400 mt-1 font-semibold">
                          Customer saves ₹{(Number(formData.price) - Number(formData.salePrice)).toLocaleString('en-IN')} (
                          {Math.round(((Number(formData.price) - Number(formData.salePrice)) / Number(formData.price)) * 100)}% OFF)
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                        Promotional Badge Text
                      </label>
                      <input
                        type="text"
                        value={formData.saleBadge}
                        onChange={(e) => setFormData({ ...formData, saleBadge: e.target.value })}
                        placeholder="e.g. LIMITED DEAL, DIWALI SALE"
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors uppercase text-xs font-semibold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Grid 2: Condition & Stock Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Condition (Radio: New / Refurbished) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Condition *
                  </label>
                  <div className="flex items-center gap-3">
                    {['New', 'Refurbished'].map((cond) => (
                      <label
                        key={cond}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border cursor-pointer transition-colors flex-1 text-center justify-center ${
                          formData.condition === cond
                            ? 'bg-[#cd4811]/15 border-[#cd4811] text-white font-semibold'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name="condition"
                          value={cond}
                          checked={formData.condition === cond}
                          onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                          className="sr-only"
                        />
                        <span>{cond}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Stock Status Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Stock Status *
                  </label>
                  <select
                    value={formData.stockStatus}
                    onChange={(e) => setFormData({ ...formData, stockStatus: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors"
                  >
                    {STOCK_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Warranty */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Warranty Information
                </label>
                <input
                  type="text"
                  value={formData.warranty}
                  onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                  placeholder="e.g., 1-Year Warranty, 6-Month Warranty"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors"
                />
              </div>

              {/* Description (2-3 lines of specs/features) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Description & Specs
                </label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Intel Core i5 8th Gen, 16GB RAM, 512GB NVMe SSD, 14-inch Full HD."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors resize-none"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#cd4811] focus:ring-1 focus:ring-[#cd4811] transition-colors"
                />
                {formData.imageUrl && (
                  <div className="mt-2 flex items-center gap-3 p-2 bg-slate-950/60 rounded-xl border border-slate-800">
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="size-12 rounded-lg object-cover border border-slate-700"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                    <span className="text-xs text-slate-400 truncate max-w-sm">
                      {formData.imageUrl}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#cd4811] hover:bg-[#b03d0d] active:scale-95 text-white font-semibold transition-all shadow-md shadow-[#cd4811]/20 cursor-pointer disabled:opacity-50"
                >
                  <Save className="size-4" />
                  {isSaving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3.3 DELETE CONFIRMATION MODAL                            */}
      {/* ======================================================== */}
      {deleteModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-[#0b1c30] border border-rose-900/60 rounded-2xl shadow-2xl p-6 text-slate-100">
            <div className="size-12 rounded-2xl bg-rose-950/80 border border-rose-800 flex items-center justify-center mx-auto mb-4 text-rose-400">
              <AlertTriangle className="size-6" />
            </div>

            <h3 className="text-lg font-bold text-center text-white mb-2">
              Confirm Delete
            </h3>

            <p className="text-sm text-slate-300 text-center mb-6 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-white">"{deleteModalProduct.name}"</strong>? This action
              cannot be undone.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalProduct(null)}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-semibold transition-all shadow-md shadow-rose-900/40 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
