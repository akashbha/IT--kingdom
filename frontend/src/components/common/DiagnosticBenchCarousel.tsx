import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Icon3D } from '../icons3d';

export interface DiagnosticSlide {
  id: string;
  image: string;
  imageWebp?: string;
  alt: string;
  title: string;
  category: string;
}

export const DIAGNOSTIC_SLIDES: DiagnosticSlide[] = [
  {
    id: 'bga-rework',
    image: '/assets/carousel/bga-rework-workstation.jpg',
    imageWebp: '/assets/carousel/bga-rework-workstation.webp',
    alt: 'Electronics diagnostics in Bengaluru showing a high-precision BGA chip rework station and stereo microscope in IT Kingdom lab',
    title: 'Class-10,000 Precision BGA Rework Station',
    category: 'Chip-Level Lab',
  },
  {
    id: 'motherboard-service',
    image: '/assets/carousel/laptop-motherboard-service.jpg',
    imageWebp: '/assets/carousel/laptop-motherboard-service.webp',
    alt: 'Technician conducting logic board and motherboard repairs on a disassembled laptop at IT Kingdom ESD workbench',
    title: 'Laptop & Desktop Motherboard Diagnostics',
    category: 'Hardware Repair',
  },
  {
    id: 'cctv-surveillance',
    image: '/assets/carousel/cctv-surveillance-system.jpg',
    imageWebp: '/assets/carousel/cctv-surveillance-system.webp',
    alt: 'Commercial multi-camera CCTV security surveillance equipment, DVR and NVR setup',
    title: 'Commercial CCTV & Security Surveillance',
    category: 'Security Systems',
  },
  {
    id: 'hardware-upgrade',
    image: '/assets/carousel/ram-ssd-hardware-upgrade.jpg',
    imageWebp: '/assets/carousel/ram-ssd-hardware-upgrade.webp',
    alt: 'High-speed RAM memory module and NVMe SSD installation on computer motherboard',
    title: 'High-Speed RAM & NVMe SSD Hardware Upgrades',
    category: 'Hardware Upgrades',
  },
  {
    id: 'networking-infrastructure',
    image: '/assets/carousel/networking-switches-rack.jpg',
    imageWebp: '/assets/carousel/networking-switches-rack.webp',
    alt: 'Enterprise rackmount network Ethernet switches, routers, and structured patch cabling',
    title: 'Enterprise Network Switches & Cabling',
    category: 'IT Networking',
  },
  {
    id: 'technician-workshop',
    image: '/assets/carousel/technician-repair-workshop.jpg',
    imageWebp: '/assets/carousel/technician-repair-workshop.webp',
    alt: 'Certified IT Kingdom computer technician diagnosing and repairing equipment at Bengaluru repair workshop',
    title: 'Bengaluru Diagnostic & Repair Workshop',
    category: 'Workshop Lab',
  },
];

const AUTOPLAY_INTERVAL = 2800; // 2.8 seconds between slides (2-3s dynamic transition)

const slideVariants: Variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? '10%' : '-10%',
    opacity: 0,
    scale: 1.03,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 1, 0.5, 1] as const,
    },
  },
  exit: (dir: number) => ({
    x: dir < 0 ? '10%' : '-10%',
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: 0.35,
      ease: [0.25, 1, 0.5, 1] as const,
    },
  }),
};

const reducedMotionVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export const DiagnosticBenchCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const prefersReducedMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const goToNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % DIAGNOSTIC_SLIDES.length);
  }, []);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + DIAGNOSTIC_SLIDES.length) % DIAGNOSTIC_SLIDES.length);
  }, []);

  const goToSlide = useCallback((index: number) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  }, [currentIndex]);

  // Autoplay timer: advances every 5.5 seconds unless paused by hover, focus, or tab inactive
  useEffect(() => {
    if (prefersReducedMotion || isHovered || isFocused) return;

    let isDocumentVisible = !document.hidden;
    const handleVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const timer = setInterval(() => {
      if (isDocumentVisible) {
        goToNext();
      }
    }, AUTOPLAY_INTERVAL);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [prefersReducedMotion, isHovered, isFocused, goToNext]);

  // Preload upcoming slides into cache
  useEffect(() => {
    const nextIdx = (currentIndex + 1) % DIAGNOSTIC_SLIDES.length;
    const img = new Image();
    img.src = DIAGNOSTIC_SLIDES[nextIdx].image;
  }, [currentIndex]);

  // Interactive mouse movement for subtle parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to 0.5
    // Subtle shift: max ±9px horizontally, ±7px vertically
    setParallax({
      x: Math.round(xRatio * 18),
      y: Math.round(yRatio * 14),
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setParallax({ x: 0, y: 0 });
  };

  // Touch handling for mobile: support swipe & subtle deflection without blocking vertical scroll
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        time: Date.now(),
      };
      setIsHovered(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || prefersReducedMotion) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    // Apply subtle horizontal deflection only when horizontal intent is clear
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      const clampedX = Math.max(-10, Math.min(10, deltaX * 0.15));
      setParallax({ x: clampedX, y: 0 });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartRef.current) {
      const endTouch = e.changedTouches[0];
      const deltaX = endTouch.clientX - touchStartRef.current.x;
      const deltaY = endTouch.clientY - touchStartRef.current.y;
      const deltaTime = Date.now() - touchStartRef.current.time;

      // Detect swipe: horizontal movement > 40px, under 600ms
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2 && deltaTime < 600) {
        if (deltaX < 0) {
          goToNext();
        } else {
          goToPrev();
        }
      }
    }
    touchStartRef.current = null;
    setParallax({ x: 0, y: 0 });
    setIsHovered(false);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    }
  };

  const currentSlide = DIAGNOSTIC_SLIDES[currentIndex];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="IT Kingdom Diagnostic Laboratory and Service Gallery"
      aria-live="polite"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartRef.current = null;
        setParallax({ x: 0, y: 0 });
        setIsHovered(false);
      }}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-64 rounded-xl overflow-hidden bg-slate-900 group select-none focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0059bb]"
    >
      {/* Slide Images */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentSlide.id}
          custom={direction}
          variants={prefersReducedMotion ? reducedMotionVariants : slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 w-full h-full overflow-hidden"
        >
          <picture className="w-full h-full block">
            {currentSlide.imageWebp && (
              <source srcSet={currentSlide.imageWebp} type="image/webp" />
            )}
            <motion.img
              src={currentSlide.image}
              alt={currentSlide.alt}
              loading={currentIndex === 0 ? 'eager' : 'lazy'}
              fetchPriority={currentIndex === 0 ? 'high' : 'auto'}
              decoding="async"
              className="w-full h-full object-cover transform-gpu pointer-events-none select-none"
              animate={
                prefersReducedMotion
                  ? { scale: 1 }
                  : {
                      x: parallax.x,
                      y: parallax.y,
                      scale: 1.08,
                    }
              }
              transition={{
                type: 'spring',
                stiffness: 220,
                damping: 25,
                mass: 0.5,
              }}
            />
          </picture>
          {/* Subtle gradient scrim at top and bottom for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
        </motion.div>
      </AnimatePresence>

      {/* Top Left: Slide Counter */}
      <div
        style={{ transform: 'translateZ(20px)' }}
        className="absolute top-2.5 left-2.5 bg-[#0b1c30]/80 backdrop-blur-md text-white/95 px-2 py-0.5 rounded text-[10px] font-mono font-medium shadow-xs pointer-events-none z-20 flex items-center"
      >
        <span>{String(currentIndex + 1).padStart(2, '0')}</span>
        <span className="text-white/40 mx-1">/</span>
        <span className="text-white/70">{String(DIAGNOSTIC_SLIDES.length).padStart(2, '0')}</span>
      </div>

      {/* Top Right: Category Tag */}
      <div
        style={{ transform: 'translateZ(20px)' }}
        className="absolute top-2.5 right-2.5 bg-[#0b1c30]/80 backdrop-blur-md text-white/95 px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-semibold shadow-xs z-20 flex items-center gap-1.5 pointer-events-none"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span>{currentSlide.category}</span>
      </div>

      {/* Previous / Next Controls */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          goToPrev();
        }}
        className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-900/65 hover:bg-slate-900/90 text-white backdrop-blur-md flex items-center justify-center transition-all duration-200 opacity-70 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:scale-105 active:scale-95 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Previous image"
      >
        <ChevronLeft size={16} />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          goToNext();
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-slate-900/65 hover:bg-slate-900/90 text-white backdrop-blur-md flex items-center justify-center transition-all duration-200 opacity-70 sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:scale-105 active:scale-95 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Next image"
      >
        <ChevronRight size={16} />
      </button>

      {/* Bottom Left: Preserved Diagnostic Bench Status Badge */}
      <div
        style={{ transform: 'translateZ(24px)' }}
        className="absolute bottom-2 left-2 max-w-[calc(100%-5.5rem)] bg-[#213145]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 shadow-md pointer-events-none z-20"
      >
        <Icon3D name="verified" size={16} interactive={false} alt="Verified" />
        <span className="truncate">{currentSlide.title}</span>
      </div>

      {/* Bottom Right: Slide Indicator Dots */}
      <div
        style={{ transform: 'translateZ(24px)' }}
        className="absolute bottom-2 right-2 flex items-center gap-1 bg-[#0b1c30]/80 backdrop-blur-md px-2 py-1.5 rounded-md shadow-md z-20"
        role="tablist"
        aria-label="Slides"
      >
        {DIAGNOSTIC_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Slide ${idx + 1}: ${slide.title}`}
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 focus:outline-hidden cursor-pointer ${
                isActive
                  ? 'w-4 bg-white shadow-xs'
                  : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
