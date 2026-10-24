import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Clock,
  Package,
  CheckCircle2,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  MessageSquare,
  RefreshCw,
  Send,
} from 'lucide-react';

export interface AdminOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  pincode?: string;
  itemSummary: string;
  items?: Array<{
    id?: string;
    name: string;
    category?: string;
    sku?: string;
    selectedOptions?: Record<string, string>;
    quantity: number;
    image?: string;
  }>;
  fulfillmentStatus: string;
  notes?: string;
}

interface DashboardOrdersViewProps {
  orders: AdminOrder[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onUpdateFulfillment: (orderId: string, status: string) => Promise<boolean>;
}

const ENQUIRY_STAGES = [
  'Enquiry Received',
  'Quoted / Proposal Sent',
  'Fulfilled / Closed',
];

export const DashboardOrdersView: React.FC<DashboardOrdersViewProps> = ({
  orders,
  isLoading = false,
  onRefresh,
  onUpdateFulfillment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const itemsPerPage = 10;

  // Search & Filter
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        (order.email && order.email.toLowerCase().includes(q)) ||
        (order.itemSummary && order.itemSummary.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === 'All' ||
        order.fulfillmentStatus.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage) || 1;
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredOrders.slice(start, start + itemsPerPage);
  }, [filteredOrders, currentPage, itemsPerPage]);

  // Metrics (Zero revenue or payment references)
  const metrics = useMemo(() => {
    const total = orders.length;
    const newEnquiries = orders.filter((o) =>
      ['enquiry received', 'order received', 'new'].includes((o.fulfillmentStatus || '').toLowerCase())
    ).length;
    const quoted = orders.filter((o) =>
      ['quoted / proposal sent', 'processing / ready for delivery', 'in progress'].includes((o.fulfillmentStatus || '').toLowerCase())
    ).length;
    const fulfilled = orders.filter((o) =>
      ['fulfilled / closed', 'delivered', 'completed'].includes((o.fulfillmentStatus || '').toLowerCase())
    ).length;
    return { total, newEnquiries, quoted, fulfilled };
  }, [orders]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const ok = await onUpdateFulfillment(orderId, newStatus);
      if (ok && selectedOrder && selectedOrder.orderId === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, fulfillmentStatus: newStatus } : null));
      }
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getFulfillmentBadgeClass = (status: string) => {
    const s = (status || '').toLowerCase();
    if (s.includes('delivered') || s.includes('fulfilled') || s.includes('closed')) {
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }
    if (s.includes('quoted') || s.includes('processing') || s.includes('progress')) {
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    }
    return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Metric KPI Cards (Zero revenue/paid metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
            <ShoppingBag className="w-4 h-4 text-[#0059bb]" />
            Total Enquiries
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {metrics.total}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
            <Clock className="w-4 h-4 text-blue-500" />
            New Enquiries
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {metrics.newEnquiries}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
            <Package className="w-4 h-4 text-amber-500" />
            Quoted / In Review
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {metrics.quoted}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Fulfilled / Closed
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {metrics.fulfilled}
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Status Filter & Refresh */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-white dark:bg-slate-900/80 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Enquiry Ref, customer, phone, item..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0059bb]/20 focus:border-[#0059bb]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200 dark:border-slate-700/60 text-xs font-medium">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
            <button
              onClick={() => {
                setStatusFilter('All');
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                statusFilter === 'All'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All ({orders.length})
            </button>
            {ENQUIRY_STAGES.map((stage) => {
              const count = orders.filter(
                (o) => (o.fulfillmentStatus || '').toLowerCase() === stage.toLowerCase()
              ).length;
              return (
                <button
                  key={stage}
                  onClick={() => {
                    setStatusFilter(stage);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === stage
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {stage} ({count})
                </button>
              );
            })}
          </div>

          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Refresh Enquiries"
              aria-label="Refresh Enquiries"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#0059bb]' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Enquiries Table (No Payment Status column) */}
      <div className="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Ref &amp; Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items / Specifications</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-40 text-slate-400" />
                    <p className="text-base font-medium text-slate-600 dark:text-slate-300">
                      No shop enquiries match your filter
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      New hardware quote enquiries placed via shop will appear here in real time.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const cleanPhone = order.phone.replace(/\D/g, '').slice(-10);
                  const isUpdating = updatingOrderId === order.orderId;
                  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                    `Hi ${order.customerName}, regarding your IT Kingdom hardware enquiry ${order.orderId}:`
                  )}`;

                  return (
                    <tr
                      key={order.orderId}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="py-3 px-4 font-medium">
                        <div className="font-mono text-xs text-[#0059bb] font-bold">
                          {order.orderId}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-white">
                          {order.customerName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" />
                          +91 {cleanPhone}
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-sm">
                        <div className="text-xs text-slate-800 dark:text-slate-200 font-medium truncate">
                          {order.itemSummary || 'Hardware Accessory Items'}
                        </div>
                        {order.address && (
                          <div className="text-[11px] text-slate-400 truncate mt-0.5">
                            {order.address} {order.pincode ? `(${order.pincode})` : ''}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order.fulfillmentStatus}
                          disabled={isUpdating}
                          onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                          className={`text-xs font-medium rounded-lg border py-1 px-2 cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-[#0059bb] ${getFulfillmentBadgeClass(
                            order.fulfillmentStatus
                          )}`}
                        >
                          {ENQUIRY_STAGES.map((st) => (
                            <option key={st} value={st} className="dark:bg-slate-900 text-slate-900 dark:text-white">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition-colors"
                            title="Message on WhatsApp"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                            title="View Enquiry Details"
                          >
                            <Eye className="w-4 h-4" />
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

        {/* Pagination Bar */}
        {filteredOrders.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <div>
              Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredOrders.length)} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} enquiries
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Enquiry Detail Drawer Modal (Zero Payment Status, Zero Refund, Zero Razorpay ID) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 relative my-8">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Hardware Enquiry Details
                  </h3>
                  <button
                    onClick={() => handleCopy(selectedOrder.orderId)}
                    className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-[#0059bb] transition-colors"
                    title="Copy Enquiry Ref"
                  >
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ref: <span className="font-mono text-slate-600 dark:text-slate-300 font-semibold">{selectedOrder.orderId}</span> · Logged on{' '}
                  {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">
                  Customer Contact
                </span>
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  {selectedOrder.customerName}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <a
                    href={`tel:${selectedOrder.phone}`}
                    className="text-[#0059bb] hover:underline font-mono font-medium"
                  >
                    +91 {selectedOrder.phone.replace(/\D/g, '').slice(-10)}
                  </a>
                </div>
                {selectedOrder.email && (
                  <div className="flex items-center gap-2 mt-1 text-slate-600 dark:text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    <a href={`mailto:${selectedOrder.email}`} className="hover:underline">
                      {selectedOrder.email}
                    </a>
                  </div>
                )}
              </div>

              <div>
                <span className="text-slate-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">
                  Delivery / Office Location
                </span>
                <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 text-amber-500 shrink-0" />
                  <div>
                    <p>{selectedOrder.address || 'Bengaluru Location'}</p>
                    {selectedOrder.pincode && (
                      <p className="font-mono text-slate-400">PIN: {selectedOrder.pincode}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Items Requested */}
            <div className="mb-5">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Requested Hardware &amp; Specifications
              </h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                        {item.selectedOptions && Object.keys(item.selectedOptions).length > 0 && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap gap-2">
                            {Object.entries(item.selectedOptions).map(([k, v]) => (
                              <span key={k}>
                                <strong className="capitalize">{k}:</strong> {v}
                              </span>
                            ))}
                          </div>
                        )}
                        {item.sku && (
                          <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                            SKU: {item.sku}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-xs">
                          Qty: {item.quantity || 1}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-xs text-slate-700 dark:text-slate-300">
                    <p className="font-medium">{selectedOrder.itemSummary || 'Hardware Accessories'}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            {selectedOrder.notes && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 mb-5 text-xs text-amber-900 dark:text-amber-300">
                <strong>Customer Notes:</strong> {selectedOrder.notes}
              </div>
            )}

            {/* Stage Selector & Quick Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Update Stage:
                </span>
                <select
                  value={selectedOrder.fulfillmentStatus}
                  disabled={updatingOrderId === selectedOrder.orderId}
                  onChange={(e) => handleStatusChange(selectedOrder.orderId, e.target.value)}
                  className="text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-1.5 px-3 focus:ring-2 focus:ring-[#0059bb]"
                >
                  {ENQUIRY_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/91${selectedOrder.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                    `Hi ${selectedOrder.customerName}, regarding your IT Kingdom hardware enquiry ${selectedOrder.orderId}:`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp Proposal</span>
                </a>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
