import React from 'react';
import { Link } from 'react-router-dom';
import type { ProductItem } from '../../types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Icon } from '../ui/Icon';
import { Icon3D } from '../icons3d';
import { cn } from '../../lib/utils';
import { MessageSquare, ShieldCheck, MapPin, ExternalLink, Send, ArrowRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { isShopConfigured, buildShopUrl, trackShopClick } from '../../config/shopLinks';
import { getWhatsAppFallbackUrl } from '../../services/sheetService';
import { getGoogleMapsUrl } from '../../lib/content';
import { matchProductCategory } from '../../lib/productUtils';

export interface ProductCardProps {
  product: ProductItem;
  onOpenEnquiry: (product: ProductItem) => void;
  showGstBreakdown?: boolean;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenEnquiry,
  showGstBreakdown = true,
  className,
}) => {
  const { settings } = useSettings();
  const price = Number(product.price) || 0;
  const mrp = Number(product.mrp) || 0;
  const discountPercent = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  // Base price without 18% GST for corporate tax invoice clarity
  const gstRate = product.gstRate || 18;
  const basePrice = Math.round(price / (1 + gstRate / 100));
  const gstAmount = price - basePrice;

  const isAssembledDesktop =
    product.category === 'Assembled Desktop' ||
    matchProductCategory(product, 'Assembled Desktop') ||
    /assembled desktop|custom pc|gaming rig|workstation tower/i.test(
      `${product.category || ''} ${product.name || ''}`
    );

  const isRefurbishedSystem =
    !isAssembledDesktop &&
    (/refurb|refurbished/i.test(`${product.category || ''} ${product.condition || ''}`) ||
      (/laptop|monitor|ultrabook/i.test(`${product.category || ''} ${product.name || ''}`) &&
        Boolean(product.condition && product.condition.includes('Refurbished'))));
  const shopAvailable = isShopConfigured();
  const externalShopUrl = buildShopUrl(
    `/products?search=${encodeURIComponent(product.name)}`,
    product.category || 'Hardware'
  );
  const whatsAppInquiryUrl = getWhatsAppFallbackUrl(
    settings.whatsapp,
    `Hello IT Kingdom, I am inquiring about: ${product.name} (Code: ${product.id || 'N/A'}, Price: ₹${price}).`
  );

  return (
    <div
      className={cn(
        'specular-shine bg-white/95 dark:bg-[#111a2c]/95 backdrop-blur-sm rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-[#0059bb]/50 dark:hover:border-blue-500/50 hover:shadow-[0_20px_40px_-15px_rgba(0,89,187,0.16)] dark:hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between group relative overflow-hidden h-full transform-gpu',
        className
      )}
    >
      <div>
        {/* Top Tag Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <Badge
            variant={product.condition === 'Brand New' ? 'primary' : 'orange'}
            size="sm"
            className="text-[10px] font-bold shadow-2xs"
          >
            {product.condition || 'Brand New'}
          </Badge>
          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shadow-2xs">
            {product.brand || product.category || 'IT Kingdom'}
          </span>
        </div>

        {/* Visual Showcase (Image or Stylized Tech Icon) */}
        <div className="w-full h-40 rounded-xl bg-gradient-to-b from-[#f8faff] via-[#eff4ff] to-[#e8f1ff] dark:from-slate-900 dark:via-slate-850 dark:to-slate-800 flex items-center justify-center p-3 mb-4 relative overflow-hidden border border-slate-200 dark:border-slate-700/80 shadow-inner">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain transform-gpu group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <Icon3D
                name={product.icon || product.category || 'package'}
                size={64}
                glow={true}
                interactive={true}
                alt={product.name}
              />
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-2">
                {product.category}
              </span>
            </div>
          )}

          {/* Stock Tag Overlay */}
          <div className="absolute bottom-2 left-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md shadow-2xs',
                product.inStock
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30'
              )}
            >
              <span
                className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  product.inStock ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                )}
              />
              {product.inStock ? 'In Stock (Bengaluru)' : 'Procurement Available'}
            </span>
          </div>

          {/* Discount Pill */}
          {discountPercent > 0 && (
            <div className="absolute top-2 right-2 bg-[#cd4811] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
              {discountPercent}% OFF
            </div>
          )}
        </div>

        {/* Product Title */}
        <h3 className="font-headline font-bold text-sm md:text-base text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-2 min-h-[2.5rem]">
          {product.name}
        </h3>

        {/* Key Specifications */}
        {product.specs && product.specs.length > 0 && (
          <ul className="space-y-1 mb-4 text-[11px] text-slate-600 dark:text-slate-400">
            {product.specs.slice(0, 3).map((spec, i) => (
              <li key={i} className="flex items-start gap-1.5 line-clamp-1">
                <Icon name="done" className="text-[14px] text-[#0059bb] dark:text-blue-400 shrink-0 mt-0.5" />
                <span className="truncate">{spec}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Warranty & Hub Info */}
        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1">
            <ShieldCheck className="size-3.5 text-[#0059bb] dark:text-blue-400 shrink-0" />
            <span className="truncate">{product.warranty}</span>
          </div>
          <a
            href={getGoogleMapsUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            title="View IT Kingdom Service Hub on Google Maps"
            className="flex items-center gap-1 shrink-0 hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors cursor-pointer group/loc"
          >
            <MapPin className="size-3 text-[#a73400] dark:text-orange-400 group-hover/loc:scale-110 transition-transform shrink-0" />
            <span className="group-hover/loc:underline">{product.hubLocation || 'Bengaluru Hub'}</span>
          </a>
        </div>

        {/* Price display */}
        <div className="mb-4">
          <div className="flex items-baseline gap-2">
            <span className="font-headline font-bold text-base text-slate-900 dark:text-slate-100">
              {price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Contact us for a quote'}
            </span>
            {mrp > price && price > 0 && (
              <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onOpenEnquiry(product)}
          leftIcon={<MessageSquare className="size-3.5" />}
          className="text-xs font-semibold py-2 px-2"
        >
          Request Quote
        </Button>
        {isAssembledDesktop ? (
          <Link
            to={`/assembled-desktop-quote?category=${encodeURIComponent(product.category || 'Assembled Desktop')}&model=${encodeURIComponent(product.name)}&budget=${encodeURIComponent(price > 0 ? `₹${price.toLocaleString('en-IN')}` : '')}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold py-2 px-2 bg-[#cd4811] hover:bg-[#b03d0d] text-white transition-colors shadow-xs active:scale-95 cursor-pointer"
          >
            <span>Configure Rig</span>
            <ArrowRight className="size-3.5" />
          </Link>
        ) : isRefurbishedSystem && shopAvailable ? (
          <a
            href={externalShopUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShopClick(product.category || 'Refurbished')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold py-2 px-2 bg-[#0059bb] hover:bg-[#004799] text-white transition-colors shadow-xs active:scale-95 cursor-pointer"
          >
            <span>View Store</span>
            <ExternalLink className="size-3.5" />
          </a>
        ) : settings.whatsapp ? (
          <a
            href={whatsAppInquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold py-2 px-2 bg-[#25D366] hover:bg-emerald-600 text-white transition-colors shadow-xs active:scale-95 cursor-pointer"
          >
            <span>WhatsApp</span>
            <Send className="size-3.5" />
          </a>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenEnquiry(product)}
            className="text-xs font-semibold py-2 px-2"
          >
            Enquire
          </Button>
        )}
      </div>
    </div>
  );
};
