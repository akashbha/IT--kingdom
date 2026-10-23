import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { Icon } from './ui/Icon';
import { trackPhoneContactClick } from '../lib/analytics';
import { getGoogleMapsUrl } from '../lib/content';

export const AnnouncementBanner: React.FC = () => {
  const { settings } = useSettings();
  const phone = settings.phone || '9620969619';
  const cleanPhone = phone.replace(/\s+/g, '');
  const mapsUrl = getGoogleMapsUrl(settings);

  const defaultAreaText = 'Bengaluru — Kengeri, Ullal, RR Nagar, Gnana Bharathi, Nagarbhavi, Vijayanagar, Kumbalgodu, Bidadi';
  const areaContent = settings.announcement?.trim()
    ? settings.announcement.replace(/^Service Area:\s*/i, '')
    : defaultAreaText;

  return (
    <aside
      aria-label="Service Area and Contact Announcement"
      className="w-full bg-[#0d1b2a] dark:bg-[#070c16] text-[#e3edf8] dark:text-slate-200 text-[11px] sm:text-xs py-2 px-3 sm:px-4 border-b border-[#1e2f44] dark:border-slate-800 relative z-50 select-none shadow-xs"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-4 text-center sm:text-left">
        {/* Service Area Notice (Clickable to Exact Google Maps Location) */}
        <div className="flex items-center justify-center sm:justify-start gap-1.5 min-w-0">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="View IT Kingdom Service Location on Google Maps"
            className="flex items-center gap-1.5 hover:text-[#ff9871] transition-colors group cursor-pointer shrink-0"
          >
            <Icon name="location_on" className="text-[14px] text-[#ff9871] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[#ffb499] shrink-0 group-hover:underline underline-offset-2">Service Area:</span>
          </a>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="View IT Kingdom Service Location on Google Maps"
            className="text-[#cde0f5] hover:text-white truncate sm:whitespace-normal font-normal transition-colors cursor-pointer"
          >
            {areaContent}
          </a>
        </div>

        {/* Clickable Phone Number */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-medium text-[#92a8c3]">Phone:</span>
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => trackPhoneContactClick(phone, 'top_announcement_bar')}
            className="font-bold text-white hover:text-[#ff9871] underline underline-offset-2 decoration-[#ff9871]/60 hover:decoration-[#ff9871] transition-colors flex items-center gap-1 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff9871]"
            title={`Call IT Kingdom: ${phone}`}
          >
            <Icon name="call" className="text-[13px] text-[#ff9871]" />
            <span>{phone}</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default AnnouncementBanner;
