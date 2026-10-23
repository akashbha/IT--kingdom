import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { resolveWhatsAppNumber, buildWhatsAppUrl } from '../lib/content';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsAppButton: React.FC = () => {
  const location = useLocation();
  const { settings } = useSettings();

  // Hide on admin routes
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const phone = resolveWhatsAppNumber(settings);
  if (!phone) {
    return null;
  }

  const url = buildWhatsAppUrl(
    phone,
    'Hi IT Kingdom Bengaluru, I would like to inquire about laptop/desktop repair or custom PC build.'
  );

  return (
    <aside aria-label="WhatsApp quick chat" className="fixed bottom-6 right-6 z-40">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with IT Kingdom technician on WhatsApp"
        className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 min-h-[44px] min-w-[44px] font-bold text-xs group"
      >
        <MessageCircle className="size-5 shrink-0" />
        <span className="hidden sm:inline font-sans tracking-wide">WhatsApp Tech Desk</span>
      </a>
    </aside>
  );
};
