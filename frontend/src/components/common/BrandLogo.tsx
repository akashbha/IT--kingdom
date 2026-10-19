/**
 * @license
 * IT Kingdom Bengaluru — Brand Identity & Motion Component
 * Reusable vector logo component supporting static, animated, light, dark, and compact modes.
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface BrandLogoProps {
  /**
   * Color variant:
   * - 'light': Dark monochrome text & badge for light backgrounds (default public site)
   * - 'dark': White/bright text & badge for dark backgrounds (admin panel, dark cards)
   * - 'auto': Uses currentColor
   */
  variant?: 'light' | 'dark' | 'auto';

  /**
   * Whether subtle 2D motion is enabled (technician typing + screen glow).
   * Automatically respects `prefers-reduced-motion`.
   * @default true
   */
  animated?: boolean;

  /**
   * Sizing presets or custom size:
   * - 'header': standard navbar height (~36-40px desktop, ~32px mobile)
   * - 'footer': footer height (~32px)
   * - 'sidebar': admin sidebar full height (~32px)
   * - 'sidebar-collapsed': admin sidebar compact icon-only (~36px)
   * - 'login': admin login card (~44px)
   * - 'icon': standalone icon mode (~36px)
   * - 'sm': 24px height
   * - 'md': 36px height
   * - 'lg': 48px height
   * - 'custom': uses className for sizing
   */
  size?: 'header' | 'footer' | 'sidebar' | 'sidebar-collapsed' | 'login' | 'icon' | 'sm' | 'md' | 'lg' | 'custom';

  /**
   * Render only the circular technician badge icon (without "IT KINGDOM" wordmark)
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
   * Priority reveal animation on mount (subtle wordmark fade + slide)
   * @default false
   */
  revealOnMount?: boolean;
}

// Vector paths faithfully extracted from original brand geometry (viewBox 0 0 960 112)
const PATH_I1 = 'M 1 5 L 0 32 L 0 36 L 0 53 L 0 55 L 1 65 L 0 77 L 1 78 L 0 90 L 0 95 L 1 96 L 0 103 L 1 106 L 9 106 L 9 5 Z';
const PATH_T  = 'M 34 6 L 34 14 L 76 15 L 76 106 L 85 106 L 86 14 L 129 13 L 128 5 Z';
const PATH_K  = 'M 198 5 L 198 106 L 207 106 L 207 93 L 239 61 L 284 106 L 296 106 L 245 55 L 295 5 L 283 5 L 211 77 L 210 77 L 208 79 L 207 5 Z';
const PATH_I2 = 'M 319 5 L 319 106 L 328 106 L 328 5 Z';
const PATH_N  = 'M 357 5 L 357 106 L 365 106 L 366 21 L 374 29 L 387 44 L 410 72 L 423 87 L 431 96 L 441 106 L 453 106 L 453 5 L 445 5 L 444 93 L 440 89 L 439 89 L 433 84 L 428 79 L 421 71 L 407 55 L 401 48 L 396 41 L 389 34 L 383 27 L 373 14 L 368 8 L 365 5 Z';
const PATH_G  = 'M 519 3 L 515 4 L 511 5 L 506 7 L 498 11 L 495 13 L 492 15 L 484 23 L 482 26 L 480 29 L 477 35 L 474 44 L 473 49 L 473 62 L 474 67 L 477 76 L 478 78 L 479 80 L 481 83 L 483 86 L 488 92 L 489 93 L 494 97 L 497 99 L 502 102 L 504 103 L 509 105 L 512 106 L 516 107 L 522 108 L 536 108 L 542 107 L 545 106 L 548 105 L 553 103 L 558 100 L 560 98 L 562 97 L 563 106 L 571 106 L 571 52 L 523 52 L 522 60 L 563 61 L 563 86 L 560 89 L 557 91 L 554 93 L 546 97 L 543 98 L 539 99 L 532 100 L 525 100 L 519 99 L 515 98 L 512 97 L 509 96 L 507 95 L 502 92 L 499 90 L 491 82 L 488 78 L 484 70 L 483 67 L 482 63 L 482 49 L 483 44 L 484 41 L 488 33 L 490 30 L 500 20 L 503 18 L 506 16 L 508 15 L 513 13 L 517 12 L 522 11 L 536 11 L 541 12 L 545 13 L 553 17 L 556 19 L 562 25 L 564 25 L 569 20 L 569 18 L 566 15 L 562 12 L 559 10 L 551 6 L 548 5 L 544 4 L 540 3 Z';
const PATH_D  = 'M 598 4 L 598 106 L 653 106 L 657 105 L 660 104 L 663 103 L 669 100 L 672 98 L 676 95 L 681 90 L 685 85 L 688 80 L 689 78 L 691 73 L 692 70 L 693 66 L 694 60 L 694 51 L 693 45 L 692 41 L 691 38 L 690 35 L 686 27 L 683 23 L 674 14 L 670 11 L 662 7 L 659 6 L 656 5 L 652 4 Z M 607 12 L 649 12 L 653 13 L 656 14 L 664 18 L 667 20 L 677 30 L 680 35 L 681 37 L 682 39 L 683 42 L 684 45 L 685 51 L 685 60 L 684 66 L 683 69 L 682 72 L 681 74 L 680 76 L 678 79 L 676 82 L 669 89 L 665 92 L 657 96 L 654 97 L 650 98 L 606 97 Z';
const PATH_M  = 'M 848 4 L 847 5 L 845 5 L 845 106 L 853 106 L 854 25 L 857 28 L 859 31 L 869 48 L 883 69 L 898 92 L 900 92 L 901 93 L 904 92 L 904 91 L 909 83 L 912 80 L 914 77 L 931 51 L 941 34 L 947 25 L 949 23 L 950 106 L 958 106 L 958 4 L 950 4 L 948 7 L 940 19 L 928 39 L 905 74 L 903 77 L 901 79 L 898 74 L 890 62 L 887 59 L 883 53 L 877 44 L 870 33 L 865 25 L 855 7 L 852 4 Z';

// Technician circular badge paths
const PATH_OUTER_RING = 'M 765 0 L 756 1 L 752 2 L 749 3 L 746 4 L 738 8 L 735 10 L 732 12 L 722 22 L 720 25 L 718 28 L 714 36 L 713 39 L 712 42 L 711 47 L 711 65 L 712 69 L 713 72 L 714 75 L 718 83 L 720 86 L 722 89 L 732 99 L 736 102 L 740 104 L 748 108 L 755 110 L 762 111 L 772 111 L 779 110 L 783 109 L 786 108 L 789 107 L 797 103 L 800 101 L 805 97 L 811 91 L 815 86 L 818 81 L 819 79 L 822 72 L 823 68 L 824 63 L 824 49 L 823 44 L 822 40 L 821 37 L 819 33 L 816 27 L 814 24 L 810 19 L 805 14 L 800 10 L 795 7 L 793 6 L 791 5 L 786 3 L 783 2 L 778 1 L 770 0 Z M 764 8 L 765 7 L 770 7 L 771 8 L 777 8 L 781 9 L 784 10 L 787 11 L 793 14 L 796 16 L 801 20 L 805 24 L 809 29 L 811 32 L 814 38 L 815 41 L 816 44 L 817 49 L 817 63 L 816 67 L 815 71 L 811 79 L 809 82 L 806 86 L 800 92 L 796 95 L 793 97 L 785 101 L 782 102 L 778 103 L 772 104 L 763 104 L 757 103 L 750 101 L 745 99 L 740 96 L 736 93 L 727 84 L 725 81 L 723 78 L 722 76 L 721 74 L 719 69 L 718 65 L 717 56 L 717 54 L 718 47 L 719 43 L 720 40 L 724 32 L 726 29 L 728 26 L 736 18 L 739 16 L 742 14 L 748 11 L 751 10 L 754 9 L 758 8 Z';
const PATH_INNER_DISC = 'M 763 15 L 757 16 L 754 17 L 751 18 L 745 21 L 742 23 L 733 32 L 731 35 L 727 43 L 726 46 L 725 52 L 725 60 L 726 65 L 727 68 L 728 71 L 731 77 L 734 81 L 740 87 L 744 90 L 752 94 L 755 95 L 758 96 L 764 96 L 765 97 L 770 97 L 776 96 L 780 95 L 783 94 L 789 91 L 792 89 L 796 86 L 800 82 L 803 78 L 806 73 L 807 71 L 808 68 L 809 65 L 810 58 L 810 55 L 809 47 L 808 44 L 807 41 L 806 39 L 805 37 L 803 34 L 801 31 L 794 24 L 791 22 L 788 20 L 786 19 L 784 18 L 781 17 L 778 16 L 772 15 Z M 764 20 L 770 20 L 773 21 L 778 26 L 779 28 L 779 37 L 777 40 L 775 42 L 781 44 L 784 46 L 787 49 L 789 52 L 790 54 L 791 56 L 794 64 L 795 67 L 796 70 L 796 75 L 790 81 L 791 85 L 790 87 L 789 88 L 787 89 L 747 89 L 745 87 L 744 85 L 745 81 L 743 79 L 742 79 L 741 78 L 741 77 L 739 75 L 739 70 L 742 61 L 744 56 L 745 54 L 746 52 L 748 49 L 751 46 L 754 44 L 760 42 L 757 39 L 756 37 L 756 28 L 757 26 L 762 21 Z';
const PATH_HEAD       = 'M 765 24 L 763 25 L 761 27 L 760 29 L 760 35 L 761 37 L 764 40 L 766 40 L 769 40 L 771 40 L 774 37 L 775 35 L 775 30 L 774 28 L 771 25 L 769 24 Z';
const PATH_SHOULDERS  = 'M 762 46 L 758 47 L 756 48 L 754 49 L 751 53 L 784 53 L 781 49 L 779 48 L 777 47 L 774 46 Z';
const PATH_LAPTOP     = 'M 748 58 L 749 77 L 750 79 L 785 79 L 785 77 L 786 76 L 786 57 Z';

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, { full: string; icon: string }> = {
  header: {
    full: 'h-6 sm:h-7 md:h-8 lg:h-9 w-auto max-w-[135px] sm:max-w-[170px] md:max-w-[205px] lg:max-w-[245px]',
    icon: 'h-7 w-7 sm:h-8 sm:w-8 md:h-9 md:w-9',
  },
  footer: {
    full: 'h-7 sm:h-8 w-auto max-w-[180px] sm:max-w-[210px]',
    icon: 'h-7 w-7 sm:h-8 sm:w-8',
  },
  sidebar: {
    full: 'h-7 w-auto max-w-[170px]',
    icon: 'size-7',
  },
  'sidebar-collapsed': {
    full: 'size-8',
    icon: 'size-8',
  },
  login: {
    full: 'h-10 sm:h-12 w-auto max-w-[280px]',
    icon: 'size-12 sm:size-14',
  },
  icon: {
    full: 'size-8',
    icon: 'size-8',
  },
  sm: {
    full: 'h-6 w-auto max-w-[140px]',
    icon: 'size-6',
  },
  md: {
    full: 'h-9 w-auto max-w-[220px]',
    icon: 'size-9',
  },
  lg: {
    full: 'h-12 w-auto max-w-[300px]',
    icon: 'size-12',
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
  const shouldAnimate = animated && !prefersReducedMotion;

  // Visual styling parameters based on variant
  const isDark = variant === 'dark';
  const textFill = isDark ? '#ffffff' : '#0b1c30';
  const ringFill = isDark ? '#ffffff' : '#0b1c30';
  const discFill = isDark ? '#0059bb' : '#0b1c30';
  const techFill = '#ffffff';
  const glowColor = isDark ? '#38bdf8' : '#0070ea';
  const glowAccent = isDark ? '#7dd3fc' : '#60a5fa';

  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.header;
  const currentSizeClass = iconOnly || size === 'sidebar-collapsed' || size === 'icon' ? sizeStyle.icon : sizeStyle.full;

  // Standalone Icon Mode (ViewBox centered tightly around the technician circle: 711 0 114 112)
  if (iconOnly || size === 'sidebar-collapsed' || size === 'icon') {
    return (
      <div
        className={`inline-flex items-center justify-center shrink-0 select-none ${currentSizeClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="711 0 114 112"
          width="100%"
          height="100%"
          fill="none"
          className="overflow-visible block"
        >
          {/* Outer Concentric Ring */}
          <path d={PATH_OUTER_RING} fill={ringFill} fillRule="evenodd" />

          {/* Inner Badge Disc */}
          <path d={PATH_INNER_DISC} fill={discFill} fillRule="evenodd" />

          {/* Technician Head */}
          <path d={PATH_HEAD} fill={techFill} fillRule="evenodd" />

          {/* Technician Shoulders */}
          <path d={PATH_SHOULDERS} fill={techFill} fillRule="evenodd" />

          {/* Laptop Screen Display Glow / Diagnostic Highlights */}
          {shouldAnimate ? (
            <motion.g
              animate={{ opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="754" y="61" width="26" height="14" rx="2" fill={glowColor} opacity={0.4} />
              <line x1="758" y1="65" x2="774" y2="65" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="68" x2="777" y2="68" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="71" x2="769" y2="71" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
            </motion.g>
          ) : (
            <g>
              <rect x="754" y="61" width="26" height="14" rx="2" fill={glowColor} opacity={0.45} />
              <line x1="758" y1="65" x2="774" y2="65" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="68" x2="777" y2="68" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="71" x2="769" y2="71" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}

          {/* Laptop Body & Keyboard Base */}
          <path d={PATH_LAPTOP} fill={techFill} fillRule="evenodd" />

          {/* Subtle Hands Typing Motion */}
          {shouldAnimate ? (
            <>
              <motion.g
                animate={{ y: [0, -1.2, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              >
                <circle cx="748" cy="76" r="1.8" fill={techFill} />
              </motion.g>
              <motion.g
                animate={{ y: [0, 1.2, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
              >
                <circle cx="786" cy="76" r="1.8" fill={techFill} />
              </motion.g>
            </>
          ) : (
            <>
              <circle cx="748" cy="76" r="1.8" fill={techFill} />
              <circle cx="786" cy="76" r="1.8" fill={techFill} />
            </>
          )}
        </svg>
      </div>
    );
  }

  // Full Wordmark + Technician Badge (ViewBox 0 0 960 112)
  return (
    <div
      className={`inline-flex items-center shrink-0 select-none ${currentSizeClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 960 112"
        width="100%"
        height="100%"
        fill="none"
        className="overflow-visible block"
      >
        {/* Step 1: Wordmark Reveal on Mount if requested */}
        {revealOnMount && shouldAnimate ? (
          <motion.g
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            fill={textFill}
            fillRule="evenodd"
          >
            <path d={PATH_I1} />
            <path d={PATH_T} />
            <path d={PATH_K} />
            <path d={PATH_I2} />
            <path d={PATH_N} />
            <path d={PATH_G} />
            <path d={PATH_D} />
            <path d={PATH_M} />
          </motion.g>
        ) : (
          <g fill={textFill} fillRule="evenodd">
            <path d={PATH_I1} />
            <path d={PATH_T} />
            <path d={PATH_K} />
            <path d={PATH_I2} />
            <path d={PATH_N} />
            <path d={PATH_G} />
            <path d={PATH_D} />
            <path d={PATH_M} />
          </g>
        )}

        {/* Step 2: Technician 'O' Badge */}
        <g>
          {/* Outer Concentric Ring */}
          <path d={PATH_OUTER_RING} fill={ringFill} fillRule="evenodd" />

          {/* Inner Badge Disc */}
          <path d={PATH_INNER_DISC} fill={discFill} fillRule="evenodd" />

          {/* Technician Head */}
          <path d={PATH_HEAD} fill={techFill} fillRule="evenodd" />

          {/* Technician Shoulders */}
          <path d={PATH_SHOULDERS} fill={techFill} fillRule="evenodd" />

          {/* Laptop Screen Display Glow / Diagnostic Highlights */}
          {shouldAnimate ? (
            <motion.g
              animate={{ opacity: [0.35, 0.95, 0.35] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="754" y="61" width="26" height="14" rx="2" fill={glowColor} opacity={0.4} />
              <line x1="758" y1="65" x2="774" y2="65" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="68" x2="777" y2="68" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="71" x2="769" y2="71" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
            </motion.g>
          ) : (
            <g>
              <rect x="754" y="61" width="26" height="14" rx="2" fill={glowColor} opacity={0.45} />
              <line x1="758" y1="65" x2="774" y2="65" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="68" x2="777" y2="68" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
              <line x1="758" y1="71" x2="769" y2="71" stroke={glowAccent} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}

          {/* Laptop Body & Keyboard Base */}
          <path d={PATH_LAPTOP} fill={techFill} fillRule="evenodd" />

          {/* Subtle Hands Typing Motion */}
          {shouldAnimate ? (
            <>
              <motion.g
                animate={{ y: [0, -1.2, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              >
                <circle cx="748" cy="76" r="1.8" fill={techFill} />
              </motion.g>
              <motion.g
                animate={{ y: [0, 1.2, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
              >
                <circle cx="786" cy="76" r="1.8" fill={techFill} />
              </motion.g>
            </>
          ) : (
            <>
              <circle cx="748" cy="76" r="1.8" fill={techFill} />
              <circle cx="786" cy="76" r="1.8" fill={techFill} />
            </>
          )}
        </g>
      </svg>
    </div>
  );
};

export default BrandLogo;
