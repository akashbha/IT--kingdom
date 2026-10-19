import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  Laptop,
  ShoppingBag,
  Wrench,
  Clock,
  DollarSign,
  ChevronRight,
  Shield,
  RefreshCw,
  X,
  History,
} from 'lucide-react';
import { CustomerProfile } from '../../data/mockData';

export interface DashboardCustomersViewProps {
  customers: CustomerProfile[];
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const DashboardCustomersView: React.FC<DashboardCustomersViewProps> = ({
  customers,
  onRefresh,
  isRefreshing = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    let repeatCount = 0;
    let highValueCount = 0;
    let totalLifetimeRevenue = 0;

    customers.forEach((c) => {
      totalLifetimeRevenue += c.totalSpend || 0;
      if (c.totalBookings + c.totalOrders > 1) {
        repeatCount++;
      }
      if (c.totalSpend >= 20000) {
        highValueCount++;
      }
    });

    return {
      total: customers.length,
      repeatCount,
      highValueCount,
      totalLifetimeRevenue,
    };
  }, [customers]);

  // Filtered List
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        c.devices.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [customers, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#0b1c30]">Customer Intelligence & Directory</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Aggregated CRM
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified customer profiles consolidated from chip-level repair tickets, hardware sales, and corporate inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Sync Directory</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Unique Clients</span>
            <Users className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#0b1c30]">{metrics.total}</div>
          <div className="text-[11px] text-slate-500 mt-1">Verified phone identities</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Repeat Patrons</span>
            <History className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-900">{metrics.repeatCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">Multiple repairs or hardware orders</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">High-Value Accounts</span>
            <DollarSign className="size-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-900">{metrics.highValueCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">Lifetime spend &gt; ₹20,000</div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Aggregated Spend</span>
            <ShoppingBag className="size-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-indigo-900 font-mono">
            ₹{metrics.totalLifetimeRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Total revenue attributed to clients</div>
        </div>
      </div>

      {/* Main Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="size-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, mobile phone, device model..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="text-xs text-slate-500">
            Showing {filteredCustomers.length} client{filteredCustomers.length === 1 ? '' : 's'}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Client Name</th>
                <th className="py-3 px-4">Mobile Contact</th>
                <th className="py-3 px-4">Service Devices</th>
                <th className="py-3 px-4 text-center">Repairs</th>
                <th className="py-3 px-4 text-center">Purchases</th>
                <th className="py-3 px-4 text-right">Lifetime Spend</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600">No matching client records</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.phone} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#0b1c30]">
                      {c.name}
                      {c.email && (
                        <div className="text-[11px] text-slate-400 font-normal">{c.email}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      +91 {c.phone}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                      {c.devices.length > 0 ? c.devices.join(', ') : 'Standard Hardware'}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                      {c.totalBookings}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                      {c.totalOrders}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-blue-700">
                      ₹{c.totalSpend.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                      {c.lastActive ? new Date(c.lastActive).toLocaleDateString() : 'Active'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 font-semibold text-[11px] cursor-pointer transition-all"
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CUSTOMER TIMELINE DRAWER / MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="size-12 rounded-2xl bg-blue-100 text-blue-700 font-bold text-lg flex items-center justify-center">
                {selectedCustomer.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0b1c30]">{selectedCustomer.name}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="font-mono">+91 {selectedCustomer.phone}</span>
                  {selectedCustomer.email && <span>• {selectedCustomer.email}</span>}
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2.5 mb-5 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Spend</div>
                <div className="text-base font-bold font-mono text-blue-700">
                  ₹{selectedCustomer.totalSpend.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Repair Jobs</div>
                <div className="text-base font-bold text-slate-800">
                  {selectedCustomer.totalBookings}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Store Orders</div>
                <div className="text-base font-bold text-slate-800">
                  {selectedCustomer.totalOrders}
                </div>
              </div>
            </div>

            {/* Service Devices */}
            <div className="mb-4">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                Serviced Hardware Equipment
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedCustomer.devices.map((d, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 flex items-center gap-1.5"
                  >
                    <Laptop className="size-3 text-slate-500" />
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                Operational Event Timeline
              </span>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedCustomer.history.map((h, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#0b1c30] flex items-center gap-1.5">
                        {h.type === 'BOOKING' ? (
                          <Wrench className="size-3 text-blue-600" />
                        ) : (
                          <ShoppingBag className="size-3 text-emerald-600" />
                        )}
                        <span>{h.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Ref #{h.id} • {h.status}
                      </div>
                    </div>
                    {h.amount !== undefined && (
                      <span className="font-mono font-bold text-slate-800">
                        ₹{h.amount.toLocaleString()}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
