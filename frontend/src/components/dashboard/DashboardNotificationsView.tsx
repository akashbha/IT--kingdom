import React from 'react';
import {
  Bell,
  CalendarClock,
  Cpu,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { AdminBooking, AdminLead, AdminJob } from '../../services/sheetService';

interface DashboardNotificationsViewProps {
  bookings: AdminBooking[];
  leads: AdminLead[];
  jobs: AdminJob[];
  onNavigateTab: (tabId: string) => void;
}

export const DashboardNotificationsView: React.FC<DashboardNotificationsViewProps> = ({
  bookings,
  leads,
  jobs,
  onNavigateTab,
}) => {
  const newBookings = bookings.filter((b) => (b.status || '').toLowerCase() === 'new');
  const newLeads = leads.filter((l) => (l.status || '').toLowerCase() === 'new');
  const handoverJobs = jobs.filter((j) => (j.status || '').toLowerCase() === 'handover');

  const alerts = [
    ...newBookings.map((b) => ({
      id: `booking-${b.row}`,
      type: 'booking',
      title: `New Doorstep / Walk-in Booking #${b.ref || b.row}`,
      desc: `${b.name} (${b.phone}) requested "${b.service}" in ${b.area || 'Bengaluru'}. Preferred slot: ${b.date} ${b.slot}.`,
      time: b.received || 'Recent',
      tab: 'bookings',
      badge: 'Pending Assignment',
      badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      borderStyle: 'border-l-4 border-l-emerald-500 border-slate-200/80',
    })),
    ...newLeads.map((l) => ({
      id: `lead-${l.row}`,
      type: 'lead',
      title: `Uncontacted Customer Inquiry from ${l.name}`,
      desc: `Company: ${l.company || 'Direct'} · Phone: ${l.phone}. Inquiry: "${l.message || 'General contact'}".`,
      time: l.received || 'Recent',
      tab: 'leads',
      badge: 'Action Required',
      badgeStyle: 'bg-orange-50 text-[#cd4811] border-orange-200',
      borderStyle: 'border-l-4 border-l-[#cd4811] border-slate-200/80',
    })),
    ...handoverJobs.map((j) => ({
      id: `job-${j.row}`,
      type: 'job',
      title: `Repair Completed & Ready for Handover: Token #${j.ref}`,
      desc: `Customer ${j.name} (${j.phone}). Diagnostic note: "${j.note || 'QC passed'}". Ready for collection.`,
      time: j.updated || 'Recent',
      tab: 'jobs',
      badge: 'Ready for Delivery',
      badgeStyle: 'bg-blue-50 text-[#0059bb] border-blue-200',
      borderStyle: 'border-l-4 border-l-[#0059bb] border-slate-200/80',
    })),
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-2">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-orange-50 border border-orange-200 text-[#cd4811] flex items-center justify-center shrink-0">
            <Bell className="size-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0b1c30] tracking-tight">
              Real-Time Notifications &amp; Operational Alerts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated intake alerts, customer booking requests awaiting technician dispatch, and completed repair handovers.
            </p>
          </div>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 shadow-xs">
          <CheckCircle2 className="size-10 mx-auto mb-3 text-emerald-500" />
          <h3 className="text-sm font-bold text-[#0b1c30]">All Caught Up!</h3>
          <p className="text-xs text-slate-500 mt-1">
            No pending bookings, uncontacted leads, or uncollected repair tokens require immediate attention.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-2xl border bg-white ${al.borderStyle} transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs hover:shadow-md`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#0b1c30]">{al.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${al.badgeStyle}`}>
                    {al.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{al.desc}</p>
                <div className="text-[10px] text-slate-400 font-mono pt-0.5">{al.time}</div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab(al.tab)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 border border-slate-200 flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer transition-colors shadow-xs"
              >
                <span>View in Module</span>
                <ArrowRight className="size-3.5 text-[#0059bb]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardNotificationsView;
