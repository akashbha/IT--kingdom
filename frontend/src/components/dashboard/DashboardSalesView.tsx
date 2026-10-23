import React, { useState, useMemo, useRef } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  FileText,
  DollarSign,
  TrendingUp,
  RefreshCw,
  X,
  Truck,
  Building,
  User,
  Phone,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import type { Order, OrderItem, ProductItem } from '../../types';
import {
  SimpleOrderStatus,
  SIMPLE_ORDER_STATUSES,
  toSimpleOrderStatus,
  toBackendFulfillmentStatus,
} from '../../types';

export interface DashboardSalesViewProps {
  orders: Order[];
  products: ProductItem[];
  onCreateSale: (sale: Omit<Order, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  onUpdateSale: (id: string, updates: Partial<Order>) => Promise<{ success: boolean; error?: string }>;
  onDeleteSale: (id: string) => Promise<{ success: boolean; error?: string }>;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const DashboardSalesView: React.FC<DashboardSalesViewProps> = ({
  orders,
  products,
  onCreateSale,
  onUpdateSale,
  onDeleteSale,
  onRefresh,
  isRefreshing = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | SimpleOrderStatus>('All');

  // Selected Order for Invoice Print View
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Status Edit Modal
  const [statusModalOrder, setStatusModalOrder] = useState<Order | null>(null);
  const [newPaymentStatus, setNewPaymentStatus] = useState<Order['paymentStatus']>('UNPAID');
  const [newOrderStatus, setNewOrderStatus] = useState<SimpleOrderStatus>('Order Received');
  const [statusNotes, setStatusNotes] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Manual Sale Creation Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [manualPrice, setManualPrice] = useState(products[0]?.price || 0);
  const [salePayment, setSalePayment] = useState<Order['paymentStatus']>('PAID_UPI');
  const [saleOrderStatus, setSaleOrderStatus] = useState<SimpleOrderStatus>('Delivered');
  const [saleNotes, setSaleNotes] = useState('');
  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Metrics
  const metrics = useMemo(() => {
    let totalRevenue = 0;
    let paidCount = 0;
    let pendingFulfillment = 0;
    let refundedCount = 0;

    orders.forEach((o) => {
      if (o.paymentStatus !== 'REFUNDED') {
        totalRevenue += o.totalAmount || 0;
      }
      if (o.paymentStatus?.startsWith('PAID')) {
        paidCount++;
      } else if (o.paymentStatus === 'REFUNDED') {
        refundedCount++;
      }

      if (o.fulfillmentStatus === 'PENDING_CONFIRMATION' || o.fulfillmentStatus === 'PROCESSING') {
        pendingFulfillment++;
      }
    });

    const aov = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

    return {
      totalRevenue,
      totalOrders: orders.length,
      paidCount,
      pendingFulfillment,
      aov,
      refundedCount,
    };
  }, [orders]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        searchQuery === '' ||
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerPhone.includes(searchQuery);

      const matchPayment =
        paymentFilter === 'All' ||
        (paymentFilter === 'PAID' && o.paymentStatus?.startsWith('PAID')) ||
        o.paymentStatus === paymentFilter;

      const simple = toSimpleOrderStatus(o.orderStatus || o.fulfillmentStatus || o.status);
      const matchFulfillment =
        orderStatusFilter === 'All' || simple === orderStatusFilter;

      return matchSearch && matchPayment && matchFulfillment;
    });
  }, [orders, searchQuery, paymentFilter, orderStatusFilter]);

  const handleOpenStatusModal = (order: Order) => {
    setStatusModalOrder(order);
    setNewPaymentStatus(order.paymentStatus || 'UNPAID');
    setNewOrderStatus(toSimpleOrderStatus(order.orderStatus || order.fulfillmentStatus || order.status));
    setStatusNotes(order.notes || '');
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalOrder) return;
    setIsUpdatingStatus(true);
    try {
      const res = await onUpdateSale(statusModalOrder.id, {
        paymentStatus: newPaymentStatus,
        fulfillmentStatus: toBackendFulfillmentStatus(newOrderStatus),
        orderStatus: newOrderStatus,
        status: newOrderStatus,
        notes: statusNotes,
      });
      if (res.success) {
        setStatusModalOrder(null);
      } else {
        alert(res.error || 'Failed to update order status');
      }
    } catch (err: any) {
      alert(err?.message || 'Update failed');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setCreateError('Customer name and phone are required.');
      return;
    }

    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) {
      setCreateError('Please select a valid hardware product.');
      return;
    }

    const sub = manualPrice * quantity;
    const gst = Math.round(sub * 0.18);
    const tot = sub + gst;

    setIsSubmittingSale(true);
    setCreateError(null);

    try {
      const res = await onCreateSale({
        customerName,
        customerPhone,
        customerEmail,
        address: address || 'Store Counter Dispatch',
        items: [
          {
            product: { ...prod, price: manualPrice },
            quantity,
          },
        ],
        subtotal: sub,
        gstAmount: gst,
        totalAmount: tot,
        paymentStatus: salePayment,
        fulfillmentStatus: toBackendFulfillmentStatus(saleOrderStatus),
        orderStatus: saleOrderStatus,
        status: saleOrderStatus,
        notes: saleNotes,
      });

      if (res.success) {
        setIsCreateModalOpen(false);
      } else {
        setCreateError(res.error || 'Could not record sale.');
      }
    } catch (err: any) {
      setCreateError(err?.message || 'Network error.');
    } finally {
      setIsSubmittingSale(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#0b1c30]">Sales Records & Order Ledger</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Verified Revenue
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit-tracked orders from storefront cart, walk-in counter sales, and converted quotations.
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
            onClick={() => {
              setCustomerName('');
              setCustomerPhone('');
              setCustomerEmail('');
              setAddress('');
              setQuantity(1);
              setManualPrice(products[0]?.price || 0);
              setCreateError(null);
              setIsCreateModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-[#004596] hover:from-blue-700 hover:to-[#003c82] rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Record Direct Sale</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Recorded Revenue</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900 font-mono">
            ₹{metrics.totalRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">From completed customer sales</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Sales Invoices</span>
            <CreditCard className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#0b1c30]">{metrics.totalOrders}</div>
          <div className="text-[11px] text-slate-500 mt-1">{metrics.paidCount} confirmed paid</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Average Order Value</span>
            <TrendingUp className="size-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-900 font-mono">
            ₹{metrics.aov.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Per sales transaction</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Fulfillment</span>
            <Clock className="size-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-900">{metrics.pendingFulfillment}</div>
          <div className="text-[11px] text-amber-700/80 mt-1">Awaiting dispatch or packaging</div>
        </div>
      </div>

      {/* Sales Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search & Filters */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="size-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders by Order #, Customer, Phone..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-[#0b1c30] focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Payment States</option>
              <option value="PAID">Any Paid (Cash/UPI/NEFT)</option>
              <option value="PAID_UPI">Paid UPI</option>
              <option value="PAID_CASH">Paid Cash</option>
              <option value="PAID_NEFT">Paid NEFT/RTGS</option>
              <option value="UNPAID">Unpaid / Credit</option>
              <option value="REFUNDED">Refunded</option>
            </select>

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as any)}
              className="text-xs bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-[#0b1c30] font-semibold focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Order Statuses</option>
              {SIMPLE_ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4">Purchased Items</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Invoice & Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600">No matching sales records found</p>
                    <p className="text-xs text-slate-400 mt-1">Orders from the store cart or manual entries will appear here</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => {
                  const isPaid = o.paymentStatus?.startsWith('PAID');
                  const isDelivered = o.fulfillmentStatus === 'DELIVERED';

                  return (
                    <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                        {o.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0b1c30]">{o.customerName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{o.customerPhone}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                        {o.items?.map((it) => `${it.product?.name || 'Item'} (x${it.quantity})`).join(', ') || 'Hardware items'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-[#0b1c30]">
                        ₹{(o.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : o.paymentStatus === 'REFUNDED'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {o.paymentStatus || 'UNPAID'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {(() => {
                          const simpleOrder = toSimpleOrderStatus(
                            o.orderStatus || o.fulfillmentStatus || o.status
                          );
                          return (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                simpleOrder === 'Delivered'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : simpleOrder === 'Processing / Ready for Delivery'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : 'bg-slate-100 text-slate-700 border border-slate-300'
                              }`}
                            >
                              {simpleOrder}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                        {new Date(o.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(o)}
                            title="Print GST Invoice"
                            className="size-7 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center cursor-pointer transition-all border border-blue-200"
                          >
                            <Printer className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenStatusModal(o)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer transition-all"
                          >
                            Update Status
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

      {/* STATUS UPDATE MODAL */}
      {statusModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setStatusModalOrder(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <h3 className="text-base font-bold text-[#0b1c30] mb-1">
              Update Order Status #{statusModalOrder.id}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Customer: {statusModalOrder.customerName} • Total: ₹{(statusModalOrder.totalAmount || 0).toLocaleString()}
            </p>

            <form onSubmit={handleSaveStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Settlement Status
                </label>
                <select
                  value={newPaymentStatus}
                  onChange={(e) => setNewPaymentStatus(e.target.value as Order['paymentStatus'])}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-semibold"
                >
                  <option value="PAID_UPI">PAID via UPI (GooglePay / PhonePe)</option>
                  <option value="PAID_CASH">PAID Cash at Counter / Delivery</option>
                  <option value="PAID_NEFT">PAID Bank NEFT / RTGS Wire</option>
                  <option value="UNPAID">UNPAID / Credit Account</option>
                  <option value="REFUNDED">REFUNDED / Reversal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Order Status
                </label>
                <select
                  value={newOrderStatus}
                  onChange={(e) => setNewOrderStatus(e.target.value as SimpleOrderStatus)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-semibold"
                >
                  {SIMPLE_ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Settlement &amp; Tracking Notes
                </label>
                <input
                  type="text"
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder="e.g. UPI Ref #8928420 / Handed over to Mr. Suresh"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStatusModalOrder(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingStatus}
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingStatus ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD DIRECT SALE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <h3 className="text-base font-bold text-[#0b1c30] mb-1">Record Direct Counter Sale</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter customer details and select the hardware sold from inventory
            </p>

            {createError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateSale} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Anand Murthy"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Product Sold
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    const prod = products.find((p) => p.id === e.target.value);
                    if (prod) setManualPrice(prod.price);
                  }}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-medium"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{p.price.toLocaleString()} (Stock: {p.stockQuantity ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Negotiated Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={salePayment}
                    onChange={(e) => setSalePayment(e.target.value as Order['paymentStatus'])}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    <option value="PAID_UPI">Paid UPI (GPay/PhonePe)</option>
                    <option value="PAID_CASH">Paid Cash at Counter</option>
                    <option value="PAID_NEFT">Paid NEFT Bank Transfer</option>
                    <option value="UNPAID">Unpaid (Corporate Billing)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Order Status
                  </label>
                  <select
                    value={saleOrderStatus}
                    onChange={(e) => setSaleOrderStatus(e.target.value as SimpleOrderStatus)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-[#0b1c30] focus:outline-none focus:border-blue-500 font-semibold"
                  >
                    {SIMPLE_ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Summary */}
              <div className="p-3 rounded-xl bg-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Grand Total (Inc 18% GST):</span>
                <span className="text-base font-bold font-mono text-blue-700">
                  ₹{Math.round(manualPrice * quantity * 1.18).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingSale}
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingSale ? 'Recording Sale...' : 'Confirm Sale Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE GST TAX INVOICE MODAL */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-slate-300 relative my-6 text-[#0b1c30]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Printer className="size-5 text-blue-600" />
                <h3 className="text-base font-bold">Tax Invoice & Cash Receipt</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="size-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet */}
            <div className="p-6 border border-slate-200 rounded-2xl bg-white space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-blue-900">IT KINGDOM</h2>
                  <p className="text-[11px] text-slate-500 font-medium">
                    IT Hardware Sales & Technical Service Lab
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Bengaluru, Karnataka
                  </p>
                  <p className="text-[11px] font-mono text-slate-600">GSTIN: 29ABCDE1234F1Z5</p>
                </div>
                <div className="text-right">
                  <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                    Tax Invoice
                  </div>
                  <div className="text-sm font-bold font-mono text-blue-700 mt-0.5">
                    {invoiceOrder.id}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Date: {new Date(invoiceOrder.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Billed To */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 flex justify-between text-xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Billed To:
                  </div>
                  <div className="font-bold text-[#0b1c30] mt-0.5">{invoiceOrder.customerName}</div>
                  <div className="text-slate-500 font-mono">{invoiceOrder.customerPhone}</div>
                  <div className="text-slate-500">{invoiceOrder.address}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Payment Method:
                  </div>
                  <div className="font-bold text-emerald-700 mt-0.5">
                    {invoiceOrder.paymentStatus || 'PAID'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Fulfillment: {invoiceOrder.fulfillmentStatus || 'DELIVERED'}
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase font-semibold">
                  <tr>
                    <th className="py-2 px-3">Description</th>
                    <th className="py-2 px-3 text-center">Qty</th>
                    <th className="py-2 px-3 text-right">Unit Price</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoiceOrder.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 font-medium">
                        {it.product?.name || 'Hardware Component'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">{it.quantity}</td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        ₹{(it.product?.price || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">
                        ₹{((it.product?.price || 0) * it.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="border-t border-slate-200 pt-3 flex flex-col items-end text-xs space-y-1">
                <div className="flex justify-between w-64 text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-mono">₹{(invoiceOrder.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-64 text-slate-600">
                  <span>GST Amount (18%):</span>
                  <span className="font-mono">₹{(invoiceOrder.gstAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-64 font-bold text-sm text-[#0b1c30] pt-1.5 border-t border-slate-300">
                  <span>Total Amount Paid:</span>
                  <span className="font-mono text-blue-700">
                    ₹{(invoiceOrder.totalAmount || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400">
                Thank you for choosing IT Kingdom Bengaluru. All hardware includes manufacturer/lab warranty.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
