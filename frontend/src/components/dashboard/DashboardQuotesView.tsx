import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  ArrowRight,
  Trash2,
  Edit,
  ExternalLink,
  Printer,
  DollarSign,
  TrendingUp,
  RefreshCw,
  X,
  FileCheck,
} from 'lucide-react';
import { Quotation, QuotationLine } from '../../data/mockData';

export interface DashboardQuotesViewProps {
  quotes: Quotation[];
  onCreateQuote: (quote: Omit<Quotation, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  onUpdateQuote: (id: string, updates: Partial<Quotation>) => Promise<{ success: boolean; error?: string }>;
  onConvertQuote: (id: string) => Promise<{ success: boolean; orderId?: string; error?: string }>;
  onDeleteQuote: (id: string) => Promise<{ success: boolean; error?: string }>;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const DashboardQuotesView: React.FC<DashboardQuotesViewProps> = ({
  quotes,
  onCreateQuote,
  onUpdateQuote,
  onConvertQuote,
  onDeleteQuote,
  onRefresh,
  isRefreshing = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedQuote, setSelectedQuote] = useState<Quotation | null>(null);

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [company, setCompany] = useState('');
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [quoteStatus, setQuoteStatus] = useState<Quotation['status']>('DRAFT');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<QuotationLine[]>([
    { id: 'line-1', description: '', quantity: 1, unitPrice: 0, amount: 0 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Metrics
  const metrics = useMemo(() => {
    let totalValue = 0;
    let acceptedValue = 0;
    let openCount = 0;
    let acceptedCount = 0;

    quotes.forEach((q) => {
      totalValue += q.totalAmount || 0;
      if (q.status === 'ACCEPTED') {
        acceptedValue += q.totalAmount || 0;
        acceptedCount++;
      } else if (q.status === 'SENT' || q.status === 'DRAFT') {
        openCount++;
      }
    });

    const conversionRate = quotes.length > 0 ? Math.round((acceptedCount / quotes.length) * 100) : 0;

    return {
      totalQuotes: quotes.length,
      openCount,
      acceptedValue,
      conversionRate,
    };
  }, [quotes]);

  // Filtered Quotes
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const matchSearch =
        searchQuery === '' ||
        q.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (q.company && q.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
        q.customerPhone.includes(searchQuery);

      const matchStatus = statusFilter === 'All' || q.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [quotes, searchQuery, statusFilter]);

  const handleOpenCreateModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCompany('');
    setValidUntil(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    setQuoteStatus('DRAFT');
    setNotes('');
    setItems([{ id: 'line-1', description: '', quantity: 1, unitPrice: 0, amount: 0 }]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (q: Quotation) => {
    setIsEditMode(true);
    setEditingId(q.id);
    setCustomerName(q.customerName);
    setCustomerPhone(q.customerPhone);
    setCustomerEmail(q.customerEmail || '');
    setCompany(q.company || '');
    setValidUntil(q.validUntil);
    setQuoteStatus(q.status);
    setNotes(q.notes || '');
    setItems(
      q.items && q.items.length > 0
        ? q.items.map((i) => ({ ...i }))
        : [{ id: 'line-1', description: '', quantity: 1, unitPrice: 0, amount: 0 }]
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleLineItemChange = (index: number, field: keyof QuotationLine, val: any) => {
    setItems((prev) => {
      const updated = [...prev];
      const cur = { ...updated[index], [field]: val };
      if (field === 'quantity' || field === 'unitPrice') {
        const qty = Number(cur.quantity) || 0;
        const price = Number(cur.unitPrice) || 0;
        cur.amount = qty * price;
      }
      updated[index] = cur;
      return updated;
    });
  };

  const handleAddLineItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `line-${Date.now()}`, description: '', quantity: 1, unitPrice: 0, amount: 0 },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const calculatedSubtotal = useMemo(() => {
    return items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
  }, [items]);

  const calculatedGst = useMemo(() => {
    return Math.round(calculatedSubtotal * 0.18);
  }, [calculatedSubtotal]);

  const calculatedTotal = calculatedSubtotal + calculatedGst;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Customer name and contact phone are required.');
      return;
    }
    const validLines = items.filter((it) => it.description.trim().length > 0);
    if (validLines.length === 0) {
      setFormError('Please add at least one line item with a description.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      if (isEditMode && editingId) {
        const res = await onUpdateQuote(editingId, {
          customerName,
          customerPhone,
          customerEmail,
          company,
          validUntil,
          status: quoteStatus,
          notes,
          items: validLines,
          subtotal: calculatedSubtotal,
          gstRate: 18,
          gstAmount: calculatedGst,
          totalAmount: calculatedTotal,
        });
        if (res.success) {
          setIsModalOpen(false);
        } else {
          setFormError(res.error || 'Failed to update quotation.');
        }
      } else {
        const res = await onCreateQuote({
          customerName,
          customerPhone,
          customerEmail,
          company,
          validUntil,
          status: quoteStatus,
          notes,
          items: validLines,
          subtotal: calculatedSubtotal,
          gstRate: 18,
          gstAmount: calculatedGst,
          totalAmount: calculatedTotal,
        });
        if (res.success) {
          setIsModalOpen(false);
        } else {
          setFormError(res.error || 'Failed to create quotation.');
        }
      }
    } catch (err: any) {
      setFormError(err?.message || 'Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConvert = async (quoteId: string) => {
    if (!window.confirm('Convert this accepted quotation into an active Sales Order?')) return;
    try {
      const res = await onConvertQuote(quoteId);
      if (res.success) {
        alert('Quotation successfully converted to a Sales Order! Check the Sales tab.');
      } else {
        alert(res.error || 'Could not convert quote.');
      }
    } catch (err: any) {
      alert(err?.message || 'Conversion failed.');
    }
  };

  const handleDelete = async (quoteId: string) => {
    if (!window.confirm(`Delete quotation ${quoteId}? This action will be audited.`)) return;
    try {
      const res = await onDeleteQuote(quoteId);
      if (!res.success) {
        alert(res.error || 'Delete failed.');
      }
    } catch (err: any) {
      alert(err?.message || 'Delete error.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#0b1c30]">Quotations & Commercial RFPs</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Commercial Desk
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Prepare itemized hardware & service estimates. Convert accepted quotes to sales orders in one click.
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
            onClick={handleOpenCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-[#004596] hover:from-blue-700 hover:to-[#003c82] rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Create Quotation</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Proposals</span>
            <FileText className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#0b1c30]">{metrics.totalQuotes}</div>
          <div className="text-[11px] text-slate-500 mt-1">Quotations prepared to date</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Acceptance</span>
            <Clock className="size-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-900">{metrics.openCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">Active Draft / Sent status</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Accepted Pipeline</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900">
            ₹{metrics.acceptedValue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Ready for order fulfillment</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Acceptance Rate</span>
            <TrendingUp className="size-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-900">{metrics.conversionRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">Actual quote win ratio</div>
        </div>
      </div>

      {/* Main Quotations Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="size-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Quote #, Customer, Company, Phone..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-[#0b1c30] focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="SENT">Sent</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="REJECTED">Rejected</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Quote Ref</th>
                <th className="py-3 px-4">Customer / Enterprise</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4 text-right">Subtotal</th>
                <th className="py-3 px-4 text-right">Grand Total (Inc GST)</th>
                <th className="py-3 px-4">Valid Until</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600">No matching quotations found</p>
                    <p className="text-xs text-slate-400 mt-1">Create a new quote or adjust search filters</p>
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q) => {
                  const isAccepted = q.status === 'ACCEPTED';
                  const isConverted = Boolean(q.convertedOrderId);

                  return (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                        {q.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0b1c30]">{q.customerName}</div>
                        <div className="text-[11px] text-slate-400">
                          {q.customerPhone} {q.company ? `• ${q.company}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {q.items?.length || 0} line item{q.items?.length === 1 ? '' : 's'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                        ₹{(q.subtotal || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0b1c30]">
                        ₹{(q.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {q.validUntil}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            q.status === 'ACCEPTED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : q.status === 'SENT'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : q.status === 'DRAFT'
                              ? 'bg-slate-100 text-slate-700 border border-slate-300'
                              : q.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {q.status}
                        </span>
                        {isConverted && (
                          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                            Order #{q.convertedOrderId}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Quick convert to sale button */}
                          {isAccepted && !isConverted && (
                            <button
                              type="button"
                              onClick={() => handleConvert(q.id)}
                              title="Convert to Sales Order"
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-all shadow-xs"
                            >
                              <FileCheck className="size-3" />
                              <span>To Sale</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(q)}
                            title="Edit Quote"
                            className="size-7 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 flex items-center justify-center cursor-pointer transition-all"
                          >
                            <Edit className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(q.id)}
                            title="Delete Quote"
                            className="size-7 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 flex items-center justify-center cursor-pointer transition-all"
                          >
                            <Trash2 className="size-3.5" />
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

      {/* CREATE / EDIT QUOTATION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative my-8">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                <FileText className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1c30]">
                  {isEditMode ? `Edit Quotation ${editingId}` : 'Create Commercial Quotation'}
                </h3>
                <p className="text-xs text-slate-500">Provide customer details and itemized pricing</p>
              </div>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Chandra"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Infosys / Personal"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="billing@company.com"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Quotation Status
                  </label>
                  <select
                    value={quoteStatus}
                    onChange={(e) => setQuoteStatus(e.target.value as Quotation['status'])}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="SENT">SENT TO CUSTOMER</option>
                    <option value="ACCEPTED">ACCEPTED (Ready for Sale)</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="EXPIRED">EXPIRED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Valid Until Date
                  </label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                    Itemized Lines
                  </span>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((it, idx) => (
                    <div key={it.id || idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Description (e.g. MacBook Pro Liquid Cleanroom Rework)"
                        value={it.description}
                        onChange={(e) => handleLineItemChange(idx, 'description', e.target.value)}
                        className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="Qty"
                        value={it.quantity}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'quantity', parseInt(e.target.value) || 1)
                        }
                        className="w-16 text-xs bg-white border border-slate-300 rounded-xl px-2 py-1.5 text-center text-[#0b1c30] font-mono"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Price ₹"
                        value={it.unitPrice}
                        onChange={(e) =>
                          handleLineItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)
                        }
                        className="w-24 text-xs bg-white border border-slate-300 rounded-xl px-2 py-1.5 text-right text-[#0b1c30] font-mono"
                      />
                      <div className="w-24 text-xs font-mono font-bold text-right text-slate-700">
                        ₹{(it.amount || 0).toLocaleString()}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(idx)}
                        disabled={items.length <= 1}
                        className="size-7 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer flex items-center justify-center"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Totals Summary */}
                <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col items-end text-xs space-y-1">
                  <div className="flex justify-between w-60 text-slate-500">
                    <span>Subtotal:</span>
                    <span className="font-mono">₹{calculatedSubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between w-60 text-slate-500">
                    <span>GST (18%):</span>
                    <span className="font-mono">₹{calculatedGst.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between w-60 font-bold text-sm text-[#0b1c30] pt-1 border-t border-slate-200">
                    <span>Grand Total:</span>
                    <span className="font-mono text-blue-700">₹{calculatedTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Terms & Diagnostic Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Includes 6 months warranty, free pickup & delivery"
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
                  {isSubmitting ? 'Saving Quote...' : isEditMode ? 'Save Changes' : 'Issue Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
