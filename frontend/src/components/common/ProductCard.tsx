import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ProductItem } from '../../types';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Icon } from '../ui/Icon';
import { Icon3D } from '../icons3d';
import { cn } from '../../lib/utils';
import { MessageSquare, ShieldCheck, MapPin, ExternalLink, Send, ArrowRight, ShoppingCart, MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from '../../context/CartContext';
import { isShopConfigured, buildShopUrl, trackShopClick } from '../../config/shopLinks';
import { getWhatsAppFallbackUrl } from '../../services/sheetService';
import { getGoogleMapsUrl } from '../../lib/content';
import { matchProductCategory } from '../../lib/productUtils';

export interface ProductCardProps {
  product: ProductItem & {
    price?: number;
    salePrice?: number;
    discountPercent?: number;
    isSaleActive?: boolean;
    saleBadge?: string;
  };
  onOpenEnquiry?: (product: ProductItem) => void;
  onAddToCart?: (product: ProductItem & { price?: number; salePrice?: number }) => void;
  showGstBreakdown?: boolean;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenEnquiry,
  onAddToCart,
  className,
}) => {
  const { settings } = useSettings();
  const { addItem, openCart } = useCart();
  const [imgError, setImgError] = useState(false);

  const isSale = Boolean(
    product.isSaleActive &&
    product.salePrice &&
    product.price &&
    product.salePrice < product.price
  );
  const effectivePrice = isSale && product.salePrice ? product.salePrice : (product.price || 0);
  const savingsPercent = (product.price && product.salePrice)
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : (product.discountPercent || 0);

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
    `Hello IT Kingdom, I am inquiring about: ${product.name} (Code: ${product.id || 'N/A'}).`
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
            variant={product.inStock ? 'success' : 'surface'}
            size="sm"
            className="font-medium"
          >
            {product.inStock ? 'In Stock' : 'Procure on Order'}
          </Badge>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
            {product.brand || product.category}
          </span>
        </div>

        {/* Product Visual Area */}
        <div className="h-36 mb-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl overflow-hidden flex items-center justify-center p-3 relative group-hover:bg-blue-50/40 dark:group-hover:bg-blue-950/20 transition-colors">
          {product.image && !imgError ? (
            <img
              src={product.image}
              alt={product.name}
              onError={() => setImgError(true)}
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : product.icon ? (
            <Icon3D
              name={product.icon}
              size={56}
              className="group-hover:scale-110 transition-transform duration-300 drop-shadow-sm"
            />
          ) : (
            <Icon
              name="inventory_2"
              className="size-12 text-slate-300 dark:text-slate-700"
            />
          )}

          {isSale && (
            <span className="absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-rose-600 text-white shadow-xs tracking-wider uppercase">
              {product.saleBadge || `${savingsPercent}% OFF`}
            </span>
          )}

          {product.condition && !isSale && (
            <span className="absolute bottom-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
              {product.condition}
            </span>
          )}
        </div>

        {/* Product Info */}
        <h3 className="font-headline font-bold text-sm text-slate-900 dark:text-slate-100 line-clamp-2 mb-1.5 group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
            {product.description}
          </p>
        )}

        {/* Specs List */}
        {product.specs && product.specs.length > 0 && (
          <ul className="space-y-1 mb-4">
            {product.specs.slice(0, 3).map((spec, i) => (
              <li
                key={i}
                className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5 truncate"
              >
                <span className="size-1 rounded-full bg-[#0059bb] dark:bg-blue-400 shrink-0" />
                <span className="truncate">{spec}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Metadata Footer: Warranty & Hub */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80 mb-3">
          <div className="flex items-center gap-1 shrink-0">
            <ShieldCheck className="size-3 text-[#0059bb] dark:text-blue-400 shrink-0" />
            <span className="truncate">{product.warranty || 'Warranty Included'}</span>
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

        {/* Price / Quote notice */}
        <div className="mb-4">
          {product.price ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className={`font-mono font-bold text-2xl tracking-tight ${isSale ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                ₹{Number(effectivePrice).toLocaleString('en-IN')}
              </span>
              {isSale && (
                <>
                  <span className="font-mono text-sm line-through text-slate-400">
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 px-1.5 py-0.5 rounded-md">
                    {product.saleBadge || `${savingsPercent}% OFF`}
                  </span>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-headline font-semibold text-sm text-[#0059bb] dark:text-blue-400">
                Contact us for a quote
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {product.price ? (
          <>
            {/* Action 1: Add to Cart (Brass) */}
            <Button
              size="sm"
              onClick={() => {
                if (onAddToCart) {
                  onAddToCart({ ...product, price: effectivePrice });
                } else {
                  addItem({
                    productId: product.id || String(product.name),
                    productName: product.name,
                    productImage: product.image || (product as any).imageUrl || '',
                    categorySlug: product.category ? product.category.toLowerCase() : 'hardware',
                    categoryName: product.category || 'Hardware',
                    variantSku: product.id || 'SKU',
                    variantName: product.name,
                    selectedOptions: {},
                    unitPrice: Number(effectivePrice) || 0,
                    mrp: Number(product.price) || 0,
                    maxStock: 10,
                    warranty: product.warranty,
                  });
                  openCart();
                }
              }}
              leftIcon={<ShoppingCart className="size-3.5" />}
              className="text-xs font-semibold py-2 px-2 bg-[#cd4811] hover:bg-[#b03d0d] text-white transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              Add to Cart
            </Button>

            {/* Action 2: Buy on WhatsApp (Outline) */}
            <a
              href={`https://wa.me/${(settings.whatsapp || '919620969619').replace(/\D/g, '')}?text=${encodeURIComponent(
                `Hello IT Kingdom, I want to buy: ${product.name} (Price: ₹${Number(effectivePrice).toLocaleString('en-IN')}, ID: ${product.id || 'N/A'}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold py-2 px-2 border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors shadow-2xs active:scale-95 cursor-pointer"
            >
              <MessageCircle className="size-3.5 text-emerald-500 shrink-0" />
              <span className="truncate">Buy on WhatsApp</span>
            </a>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenEnquiry && onOpenEnquiry(product)}
              leftIcon={<MessageSquare className="size-3.5" />}
              className="text-xs font-semibold py-2 px-2"
            >
              Request Quote
            </Button>
            {isAssembledDesktop ? (
              <Link
                to={`/assembled-desktop-quote?category=${encodeURIComponent(product.category || 'Assembled Desktop')}&model=${encodeURIComponent(product.name)}`}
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
                onClick={() => onOpenEnquiry && onOpenEnquiry(product)}
                className="text-xs font-semibold py-2 px-2"
              >
                Enquire
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
