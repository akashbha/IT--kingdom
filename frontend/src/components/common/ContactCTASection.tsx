import React from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { BorderBeam } from '../ui/border-beam';
import { Phone, MessageCircle, Calendar, MapPin, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { trackPhoneContactClick, trackWhatsAppClick } from '../../lib/analytics';
import { getGoogleMapsUrl } from '../../lib/content';

export interface ContactCTASectionProps {
  onOpenBooking: (serviceName?: string) => void;
  onNavigate?: (screen: string) => void;
}

export const ContactCTASection: React.FC<ContactCTASectionProps> = ({
  onOpenBooking,
  onNavigate,
}) => {
  const { settings } = useSettings();
  const phone = settings.phone || '';
  const cleanPhone = phone ? phone.replace(/\s+/g, '') : '';
  const whatsapp = settings.whatsapp ? settings.whatsapp.replace(/\D/g, '') : '';
  const hours = settings.hours || '';

  const hasContactCards = Boolean(phone || whatsapp);

  return (
    <section className="w-full bg-[#f8f9ff] dark:bg-[#080d17] py-14 border-t border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-gradient-to-br from-[#1b2b3d] via-[#102137] to-[#071324] text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-[#2b415e] dark:border-slate-800 relative overflow-hidden">
          <BorderBeam duration={12} rx={24} borderWidth={2} colorFrom="#0059bb" colorTo="#cd4811" />

          {/* Subtle Glows */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#0059bb]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#cd4811]/18 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left text lockup */}
            <div className={hasContactCards ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4 text-center'}>
              <Badge variant="orange" size="sm" className="font-bold">
                BENGALURU IT SERVICE &amp; DISPATCH
              </Badge>

              <h2 className="font-headline font-extrabold text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Ready to Restore Peak Performance or Equip Your Team?
              </h2>

              <p className="text-sm sm:text-base text-[#c1c6d7] leading-relaxed max-w-xl">
                Schedule a diagnostic pickup across Bengaluru, request corporate hardware procurement, or speak directly with our technical support team.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Button
                  variant="orange"
                  size="lg"
                  onClick={() => onOpenBooking()}
                  leftIcon={<Calendar className="size-4" />}
                  className="font-bold text-sm shadow-md"
                >
                  Book a Repair / Diagnostic Visit
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onNavigate('corporate-b2b')}
                  showArrow
                  className="bg-white/10 text-white hover:bg-white/20 border border-white/20 font-semibold text-sm"
                >
                  Request Corporate Quotation
                </Button>
              </div>
            </div>

            {/* Right Contact Quick Cards */}
            {hasContactCards && (
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Phone card */}
                {phone && (
                  <a
                    href={`tel:${cleanPhone}`}
                    onClick={() => trackPhoneContactClick(phone, 'contact_cta_section')}
                    className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-[#0059bb]/30 text-[#adc7ff] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        <Phone className="size-5" />
                      </div>
                      <div className="text-[10px] font-bold text-[#ffdbd0] uppercase tracking-wider">
                        Direct Phone Line
                      </div>
                      <div className="font-headline font-bold text-base text-white mt-0.5 truncate">
                        {phone}
                      </div>
                    </div>
                    {hours && (
                      <div className="text-[11px] text-[#c1c6d7] mt-2 flex items-center gap-1">
                        <Clock className="size-3 text-[#ffdbd0]" />
                        <span>{hours}</span>
                      </div>
                    )}
                  </a>
                )}

                {/* WhatsApp card */}
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                      'Hi IT Kingdom, I need express laptop repair / hardware quotation assistance.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick('contact_cta_section')}
                    className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                        <MessageCircle className="size-5" />
                      </div>
                      <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                        Instant WhatsApp
                      </div>
                      <div className="font-headline font-bold text-base text-white mt-0.5">
                        Chat with Engineer
                      </div>
                    </div>
                    <div className="text-[11px] text-emerald-400 font-semibold mt-2 flex items-center gap-1">
                      <span>Fast Quote &amp; Service Inquiry →</span>
                    </div>
                  </a>
                )}

                {/* Service Desk Location (Clickable to Exact Google Maps Location) */}
                <a
                  href={getGoogleMapsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View IT Kingdom Headquarters on Google Maps"
                  className="sm:col-span-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-[#c1c6d7] transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="size-5 text-[#ffdbd0] shrink-0 group-hover:scale-110 transition-transform" />
                    <div>
                      <span className="font-bold text-white group-hover:underline underline-offset-2">Bengaluru Service &amp; Dispatch Hub:</span>
                      <span className="block text-[11px] text-[#adc7ff]">
                        4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle · Bengaluru West
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#ffdbd0] group-hover:text-white shrink-0 hidden sm:inline-flex items-center gap-1">
                    <span>Directions</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
