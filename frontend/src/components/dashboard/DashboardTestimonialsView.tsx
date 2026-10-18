import React, { useState, useEffect } from 'react';
import {
  MessageSquareQuote,
  Star,
  Search,
  Building,
  MapPin,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { api } from '../../services/api';
import { ReviewItem, REVIEWS_DATA } from '../../data/mockData';

export const DashboardTestimonialsView: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>(REVIEWS_DATA);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.getReviews().then((data) => {
      if (data && data.length > 0) setReviews(data);
    });
  }, []);

  const filteredReviews = reviews.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (r.author || '').toLowerCase().includes(q) ||
      (r.company || '').toLowerCase().includes(q) ||
      (r.serviceUsed || '').toLowerCase().includes(q) ||
      (r.quote || '').toLowerCase().includes(q) ||
      (r.location || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[#0b1c34] border border-[#1e3455] rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <MessageSquareQuote className="size-5 text-amber-400" />
              <span>Customer Testimonials &amp; Verified Reviews</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified corporate AMC reviews and consumer repair feedback from Bengaluru clients.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Total Reviews:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[#142847] text-amber-300 font-mono font-bold border border-[#23426e]">
              {reviews.length}
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span>4.9 / 5.0 Average</span>
            </span>
          </div>
        </div>

        <div className="relative pt-2 border-t border-[#182a45]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews by client name, company, or service..."
            className="w-full bg-[#081528] border border-[#203759] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReviews.map((r) => (
          <div
            key={r.id || r.author}
            className="bg-[#0b1c34] border border-[#1e3455] hover:border-[#2b4c7c] rounded-2xl p-5 shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-gradient-to-tr from-[#0059bb] to-[#2563eb] text-white flex items-center justify-center font-bold text-sm shrink-0 border border-blue-400/30">
                    {r.author.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white leading-tight">{r.author}</h3>
                    <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      {r.role} · <span className="text-blue-300 font-medium">{r.company}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: r.rating || 5 }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>

              <blockquote className="text-xs text-slate-300 leading-relaxed italic p-3 rounded-xl bg-[#081528] border border-[#172c47]">
                "{r.quote}"
              </blockquote>
            </div>

            <div className="pt-3 border-t border-[#182a45] flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-400" />
                <span className="text-slate-300 font-medium">{r.serviceUsed}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3 text-slate-500" />
                <span>{r.location}</span>
                <span>·</span>
                <span>{r.date}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardTestimonialsView;
