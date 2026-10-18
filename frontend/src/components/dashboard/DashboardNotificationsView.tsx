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
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400',
    })),
    ...newLeads.map((l) => ({
      id: `lead-${l.row}`,
      type: 'lead',
      title: `Uncontacted Customer Inquiry from ${l.name}`,
      desc: `Company: ${l.company || 'Direct'} · Phone: ${l.phone}. Inquiry: "${l.message || 'General contact'}".`,
      time: l.received || 'Recent',
      tab: 'leads',
      badge: 'Action Required',
      color: 'border-[#cd4811]/40 bg-[#cd4811]/10 text-[#ffb59d]',
    })),
    ...handoverJobs.map((j) => ({
      id: `job-${j.row}`,
      type: 'job',
      title: `Repair Completed & Ready for Handover: Token #${j.ref}`,
      desc: `Customer ${j.name} (${j.phone}). Diagnostic note: "${j.note || 'QC passed'}". Ready for collection.`,
      time: j.updated || 'Recent',
      tab: 'jobs',
      badge: 'Ready for Delivery',
      color: 'border-blue-500/40 bg-blue-950/20 text-blue-400',
    })),
  ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-5 shadow-lg space-y-2">
        <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
          <Bell className="size-5 text-[#ffb59d]" />
          <span>Real-Time Notifications &amp; Operational Alerts</span>
        </h2>
        <p className="text-xs text-slate-400">
          Automated intake alerts, customer booking requests awaiting technician dispatch, and completed repair handovers.
        </p>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-12 text-center text-slate-400 shadow-lg">
          <CheckCircle2 className="size-10 mx-auto mb-3 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">All Caught Up!</h3>
          <p className="text-xs text-slate-500 mt-1">
            No pending bookings, uncontacted leads, or uncollected repair tokens require immediate attention.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-2xl border ${al.color} transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white">{al.title}</span>
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-bold uppercase bg-black/40 border border-white/10">
                    {al.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2">{al.desc}</p>
                <div className="text-[10px] text-slate-400 font-mono pt-0.5">{al.time}</div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab(al.tab)}
                className="px-3.5 py-1.5 rounded-xl bg-[#142847] hover:bg-[#1c3863] text-xs font-bold text-white border border-[#244575] flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <span>View in Module</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardNotificationsView;
