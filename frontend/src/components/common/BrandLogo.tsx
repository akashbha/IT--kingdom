/**
 * @license
 * IT Kingdom Bengaluru — Brand Identity & Motion Component
 * Renders the finalized IT Kingdom brand logo featuring bold, geometric sans-serif lettering
 * with the laptop icon replacing the "O" in "KINGDOM" (no person icon, no tagline).
 * Supports light and dark variants, standalone circular laptop icon mode, and subtle entrance motion.
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface BrandLogoProps {
  /**
   * Color variant:
   * - 'light': Dark monochrome lettering & badge for light backgrounds (default public site)
   * - 'dark': White/bright lettering & badge for dark backgrounds (admin panel, dark cards)
   * - 'auto': Uses currentColor or defaults to light
   */
  variant?: 'light' | 'dark' | 'auto';

  /**
   * Whether subtle entrance motion is enabled.
   * Automatically respects `prefers-reduced-motion`.
   * @default true
   */
  animated?: boolean;

  /**
   * Sizing presets or custom size:
   * - 'header': standard navbar height (~30-34px desktop, ~26-28px mobile)
   * - 'footer': footer height (~28-30px)
   * - 'sidebar': admin sidebar full height (~28px)
   * - 'sidebar-collapsed': admin sidebar compact icon-only (~32-36px)
   * - 'login': admin login card (~44px)
   * - 'icon': standalone icon mode (~32px)
   * - 'sm': 24px height
   * - 'md': 32px height
   * - 'lg': 44px height
   * - 'custom': uses className for sizing
   */
  size?: 'header' | 'footer' | 'sidebar' | 'sidebar-collapsed' | 'login' | 'icon' | 'sm' | 'md' | 'lg' | 'custom';

  /**
   * Render only the circular laptop "O" badge icon (without "IT KINGDOM" wordmark)
   * @default false
   */
  iconOnly?: boolean;

  /**
   * Custom CSS classes applied to the root wrapper
   */
  className?: string;

  /**
   * Accessible alternative text
   * @default "IT KINGDOM"
   */
  alt?: string;

  /**
   * Priority reveal animation on mount (subtle fade)
   * @default false
   */
  revealOnMount?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, { full: string; icon: string }> = {
  header: {
    full: 'h-7 sm:h-8 md:h-8.5 w-auto max-w-[205px] sm:max-w-[245px] md:max-w-[275px]',
    icon: 'size-7 sm:size-8 md:size-9',
  },
  footer: {
    full: 'h-7 sm:h-8 w-auto max-w-[230px]',
    icon: 'size-7 sm:size-8',
  },
  sidebar: {
    full: 'h-6 w-auto max-w-[155px]',
    icon: 'size-7',
  },
  'sidebar-collapsed': {
    full: 'size-8',
    icon: 'size-8',
  },
  login: {
    full: 'h-10 sm:h-12 w-auto max-w-[300px]',
    icon: 'size-12 sm:size-14',
  },
  icon: {
    full: 'size-8',
    icon: 'size-8',
  },
  sm: {
    full: 'h-5 sm:h-6 w-auto max-w-[160px]',
    icon: 'size-5 sm:size-6',
  },
  md: {
    full: 'h-7 sm:h-8 w-auto max-w-[240px]',
    icon: 'size-7 sm:size-8',
  },
  lg: {
    full: 'h-10 sm:h-12 w-auto max-w-[320px]',
    icon: 'size-10 sm:size-12',
  },
  custom: {
    full: '',
    icon: '',
  },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  animated = true,
  size = 'header',
  iconOnly = false,
  className = '',
  alt = 'IT KINGDOM',
  revealOnMount = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = (animated || revealOnMount) && !prefersReducedMotion;

  const isDark = variant === 'dark';
  const isAuto = variant === 'auto';
  const isIcon = iconOnly || size === 'sidebar-collapsed' || size === 'icon';

  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.header;
  const currentSizeClass = isIcon ? sizeStyle.icon : sizeStyle.full;

  const lightSrc = isIcon ? '/assets/brand/it-kingdom-icon.svg' : '/assets/brand/it-kingdom-logo.svg';
  const darkSrc = isIcon ? '/assets/brand/it-kingdom-icon-dark.svg' : '/assets/brand/it-kingdom-logo-dark.svg';

  const content = isAuto ? (
    <>
      <img
        src={lightSrc}
        alt={alt}
        width={isIcon ? 256 : 1005}
        height={isIcon ? 256 : 122}
        className="w-full h-full object-contain select-none pointer-events-none block dark:hidden"
        loading="eager"
        decoding="async"
      />
      <img
        src={darkSrc}
        alt={alt}
        width={isIcon ? 256 : 1005}
        height={isIcon ? 256 : 122}
        className="w-full h-full object-contain select-none pointer-events-none hidden dark:block"
        loading="eager"
        decoding="async"
      />
    </>
  ) : (
    <img
      src={isDark ? darkSrc : lightSrc}
      alt={alt}
      width={isIcon ? 256 : 1005}
      height={isIcon ? 256 : 122}
      className="w-full h-full object-contain select-none pointer-events-none block"
      loading="eager"
      decoding="async"
    />
  );

  if (shouldAnimate) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`inline-flex items-center justify-center shrink-0 ${currentSizeClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${currentSizeClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {content}
    </div>
  );
};

export default BrandLogo;
