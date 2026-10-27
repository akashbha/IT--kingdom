import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchServices, fetchServiceBySlug, fetchSettings, SiteSettings, PublicServiceItem } from '../lib/content';
import { SEO } from '../components/SEO';
import { ContactCTASection } from '../components/common/ContactCTASection';
import { getDetailedServiceMeta, DetailedServiceMeta } from '../data/serviceDetailsData';
import {
  Wrench,
  CheckCircle2,
  Phone,
  MessageCircle,
  MapPin,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface ServiceDetailScreenProps {
  onOpenBooking: (serviceName?: string) => void;
}

export const ServiceDetailScreen: React.FC<ServiceDetailScreenProps> = ({ onOpenBooking }) => {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useSettings();
  const [meta, setMeta] = useState<DetailedServiceMeta | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const loadServiceDetails = useCallback(async () => {
    if (!slug) return;
    const fallbackMeta = getDetailedServiceMeta(slug);
    try {
      const res = await fetchServiceBySlug(slug);
      if (res.found && res.service) {
        const dynamic = res.service;
        const mergedMeta: DetailedServiceMeta = {
          name: dynamic.name || dynamic.title || fallbackMeta?.name || 'Technical Service',
          slug: dynamic.slug || slug,
          category: dynamic.category || fallbackMeta?.category || 'General Repair',
          shortDesc: dynamic.short || dynamic.shortDesc || fallbackMeta?.shortDesc || '',
          fullDesc: dynamic.long || dynamic.fullDesc || fallbackMeta?.fullDesc || '',
          locationHeadline: fallbackMeta?.locationHeadline || `${dynamic.name} in Bengaluru`,
          seoTitle: `${dynamic.name} in Bengaluru | IT Kingdom`,
          brandsServiced: fallbackMeta?.brandsServiced || ['Dell', 'HP', 'Lenovo', 'ASUS', 'Acer', 'MSI'],
          howItWorks: fallbackMeta?.howItWorks || [
            { step: '01', title: 'Inspection', desc: 'Hardware diagnosis & pinout check.' },
            { step: '02', title: 'Precision Repair', desc: 'Component level repair with OEM parts.' },
            { step: '03', title: 'Quality Testing', desc: 'Stress testing, verification & GST billing.' },
          ],
          serviceAreas: fallbackMeta?.serviceAreas || [
            'Kengeri',
            'Rajarajeshwari Nagar',
            'Vijayanagar',
            'Nagarbhavi',
            'Chandra Layout',
            'Banashankari',
            'Basaveshwaranagar',
            'Malleshwaram',
          ],
          whatWeFix:
            dynamic.whatWeFix && dynamic.whatWeFix.length > 0
              ? dynamic.whatWeFix
              : fallbackMeta?.whatWeFix || [
                  'Component diagnostic testing & fault isolation',
                  'Precision repair using calibrated ESD tools',
                  'Official GST tax invoicing and component warranty',
                ],
          faqs: fallbackMeta?.faqs || [
            {
              question: `How long does ${dynamic.name} take?`,
              answer: 'Standard diagnostic turnaround is completed within 2 to 4 hours. You receive complete inspection findings before any repair begins.',
            },
            {
              question: 'What warranty is provided on this repair?',
              answer: 'All repairs include genuine OEM replacement parts backed by an official IT KINGDOM warranty.',
            },
          ],
        };
        setMeta(mergedMeta);
        return;
      }
    } catch {
      // ignore network errors
    }
    setMeta(fallbackMeta);
  }, [slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadServiceDetails();

    const handleUpdate = () => {
      loadServiceDetails();
    };
    window.addEventListener('itk-content-updated', handleUpdate);
    return () => {
      window.removeEventListener('itk-content-updated', handleUpdate);
    };
  }, [loadServiceDetails]);

  if (!meta) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="font-serif text-2xl font-bold text-[#11181E] mb-2">Service Not Found</h2>
        <p className="text-sm text-[#6B7A88] mb-6">The requested service page does not exist or has moved.</p>
        <Link
          to="/services"
          className="px-6 py-2.5 rounded-xl bg-[#1A2B3C] text-white text-xs font-bold"
        >
          View All Services
        </Link>
      </div>
    );
  }

  const phoneNum = settings.phone || '9620969619';
  const cleanPhone = phoneNum.replace(/\D/g, '');

  // Schema Markup for Service + LocalBusiness
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: meta.name,
    description: meta.shortDesc,
    provider: {
      '@type': 'LocalBusiness',
      name: 'IT Kingdom',
      telephone: `+91 ${phoneNum}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: settings.address || '4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle',
        addressLocality: 'Bengaluru',
        addressRegion: 'Karnataka',
        postalCode: '560060',
        addressCountry: 'IN',
      },
    },
    areaServed: meta.serviceAreas.map((area) => ({
      '@type': 'AdministrativeArea',
      name: `${area}, Bengaluru`,
    })),
  };

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#11181E]">
      <SEO
        title={meta.seoTitle}
        description={`${meta.locationHeadline}. ${meta.shortDesc} Fast doorstep pickup across ${meta.serviceAreas.slice(0, 3).join(', ')}.`}
        canonicalPath={`/services/${meta.slug}`}
        schema={[serviceSchema]}
      />

      {/* Breadcrumb Bar */}
      <div className="w-full bg-white border-b border-[#E5E1DA] py-3 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-[#6B7A88]">
          <Link to="/" className="hover:text-[#1A2B3C]">Home</Link>
          <span>/</span>
          <Link to="/services" className="hover:text-[#1A2B3C]">Services</Link>
          <span>/</span>
          <span className="text-[#11181E] font-semibold truncate">{meta.name}</span>
        </div>
      </div>

      {/* HERO SECTION: Problem + Locality Keyword */}
      <section className="w-full bg-[#1A2B3C] text-white py-14 lg:py-18 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#C49A4A_1px,transparent_1px)] [background-size:24px_24px]"
        />

        <div className="max-w-7xl mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#C49A4A] border border-white/10">
              <span className="size-2 rounded-full bg-[#C49A4A] animate-pulse" />
              <span>{meta.category} · Bengaluru West Service Hub</span>
            </div>

            <h1 className="font-serif font-bold text-3xl sm:text-5xl text-white tracking-tight leading-[1.15]">
              {meta.locationHeadline}
            </h1>

            <p className="font-sans text-base sm:text-lg text-[#E5E1DA] leading-relaxed">
              {meta.fullDesc}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking(meta.name)}
                className="px-8 py-3.5 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-sm shadow-md transition-all cursor-pointer flex items-center gap-2"
              >
                <span>Book This Repair</span>
                <ArrowRight className="size-4" />
              </button>

              <a
                href={`tel:+91${cleanPhone}`}
                className="px-6 py-3.5 rounded-xl border border-white/30 hover:border-[#C49A4A] hover:text-[#C49A4A] text-white font-semibold text-sm transition-all inline-flex items-center gap-2"
              >
                <Phone className="size-4 text-[#C49A4A]" />
                <span>Call +91 {phoneNum}</span>
              </a>
            </div>

            {/* Quick Guarantees Bar */}
            <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#E5E1DA]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-[#C49A4A]" /> Same-Day Turnaround
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-[#C49A4A]" /> 1-Year Warranty
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="size-4 text-[#C49A4A]" /> GST Invoice Provided
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE DETAILS: What We Fix & 3-Step Process */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: What We Fix & Process */}
          <div className="lg:col-span-8 space-y-12">
            {/* What We Fix */}
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E1DA] shadow-sm space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Symptoms &amp; Defects</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#11181E] mt-1">
                  Common Issues We Resolve
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {meta.whatWeFix.map((issue, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA]/80">
                    <CheckCircle2 className="size-5 text-[#C49A4A] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#11181E] font-medium leading-relaxed">{issue}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* How It Works (3-Step Process) */}
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E1DA] shadow-sm space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Transparent Flow</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#11181E] mt-1">
                  How It Works: 3 Simple Steps
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {meta.howItWorks.map((step) => (
                  <div key={step.step} className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#E5E1DA] space-y-2">
                    <span className="font-serif text-2xl font-bold text-[#C49A4A]">{step.step}</span>
                    <h3 className="font-serif text-base font-bold text-[#11181E]">{step.title}</h3>
                    <p className="text-xs text-[#3D4F5F] font-sans leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Frequently Asked Questions (FAQ) for Local SEO */}
            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E1DA] shadow-sm space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Questions &amp; Answers</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#11181E] mt-1">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3">
                {meta.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="border border-[#E5E1DA] rounded-2xl overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                      className="w-full p-4.5 text-left font-serif font-bold text-sm text-[#11181E] flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F7F5F2]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`size-4 text-[#C49A4A] transition-transform ${openFaqIndex === idx ? 'rotate-180' : ''}`} />
                    </button>
                    {openFaqIndex === idx && (
                      <div className="px-4.5 pb-4.5 text-xs text-[#3D4F5F] font-sans leading-relaxed border-t border-[#E5E1DA]/60 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Brands Serviced, Service Areas, Fast Action Widget */}
          <div className="lg:col-span-4 space-y-6">
            {/* Direct Booking Action Card */}
            <div className="bg-[#1A2B3C] text-white rounded-3xl p-7 shadow-xl border border-white/10 space-y-5 sticky top-28">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C49A4A]">Fast Dispatch</span>
              <h3 className="font-serif text-xl font-bold text-white">
                Need this fixed today?
              </h3>
              <p className="text-xs text-[#E5E1DA] font-sans leading-relaxed">
                Book our doorstep diagnostic service or bring your device to our Kengeri cleanroom bench.
              </p>

              <button
                type="button"
                onClick={() => onOpenBooking(meta.name)}
                className="w-full py-3.5 rounded-xl bg-[#C49A4A] hover:bg-[#B38938] text-[#1A2B3C] font-bold text-xs shadow-md transition-all cursor-pointer text-center"
              >
                Book This Repair
              </button>

              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={`tel:+91${cleanPhone}`}
                  className="w-full py-2.5 rounded-xl border border-white/20 hover:border-[#C49A4A] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="size-3.5 text-[#C49A4A]" />
                  <span>Call +91 {phoneNum}</span>
                </a>
                <a
                  href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(`Hi IT Kingdom, I need assistance with ${meta.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="size-3.5" />
                  <span>WhatsApp Technician</span>
                </a>
              </div>

              {/* Brands Serviced */}
              <div className="pt-5 border-t border-white/15 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C49A4A] block">
                  Brands Serviced
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {meta.brandsServiced.map((b) => (
                    <span key={b} className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-white font-medium">
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* Service Areas */}
              <div className="pt-4 border-t border-white/15 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C49A4A] block">
                  Service Localities
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {meta.serviceAreas.map((a) => (
                    <span key={a} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-[#E5E1DA]">
                      <MapPin className="size-2.5 text-[#C49A4A]" />
                      <span>{a}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Contact CTA Strip */}
      <ContactCTASection onOpenBooking={onOpenBooking} />
    </div>
  );
};

export default ServiceDetailScreen;
