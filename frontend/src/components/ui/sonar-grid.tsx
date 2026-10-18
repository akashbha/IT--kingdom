import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { cn } from '@/lib/utils';

const MAX_DPR = 2;
const TWO_PI = Math.PI * 2;

export interface SonarGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Distance in pixels between grid dot centers (default: 26) */
  spacing?: number;
  /** Dot radius in CSS pixels (default: 1.4) */
  dotRadius?: number;
  /** Rest-state dot opacity (0..1, default: 0.28) */
  baseOpacity?: number;
  /**
   * Dot and ring color. If omitted, uses the canvas element's computed CSS color
   * (inheriting Tailwind's text-primary or theme tokens)
   */
  color?: string;
  /** Seconds between autonomous ambient pings. Set to 0 to disable (default: 2.4) */
  pingEvery?: number;
  /** Propagation speed of the sonar wave in px/second (default: 260) */
  speed?: number;
  /** Radial thickness/width of the wave crest in px (default: 90) */
  ringWidth?: number;
  /** Dot scale multiplier at peak of the wave (default: 2.2) */
  amplitude?: number;
  /** Whether clicking or tapping triggers a sonar ping (default: true) */
  interactive?: boolean;
  /** Maximum simultaneous rings active on screen (default: 6) */
  maxRings?: number;
  /** Seed an initial ring in flight immediately on first paint (default: true) */
  seedPing?: boolean;
  /**
   * Normalized bounds [minX, minY, maxX, maxY] from 0..1 for ambient pings
   * (default: [0.15, 0.2, 0.85, 0.8])
   */
  pingArea?: [number, number, number, number];
  /** Custom CSS classes for the container */
  className?: string;
  /** Children to display above the animated background */
  children?: React.ReactNode;
}

interface ActiveRing {
  x: number;
  y: number;
  born: number;
}

export const SonarGrid = forwardRef<HTMLDivElement, SonarGridProps>(
  function SonarGrid(
    {
      spacing = 26,
      dotRadius = 1.4,
      baseOpacity = 0.28,
      color,
      pingEvery = 2.4,
      speed = 260,
      ringWidth = 90,
      amplitude = 2.2,
      interactive = true,
      maxRings = 6,
      seedPing = true,
      pingArea = [0.15, 0.2, 0.85, 0.8],
      className,
      children,
      ...props
    },
    forwardedRef
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ringsRef = useRef<ActiveRing[]>([]);
    const onWakeRef = useRef<() => void>(() => {});

    // Keep active settings accessible to animation loops without recreating callbacks
    const settingsRef = useRef({
      spacing,
      dotRadius,
      baseOpacity,
      color,
      pingEvery,
      speed,
      ringWidth,
      amplitude,
      interactive,
      maxRings,
      seedPing,
      pingArea,
    });

    settingsRef.current = {
      spacing,
      dotRadius,
      baseOpacity,
      color,
      pingEvery,
      speed,
      ringWidth,
      amplitude,
      interactive,
      maxRings,
      seedPing,
      pingArea,
    };

    // Forward ref handler
    const setContainerRef = useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [forwardedRef]
    );

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let width = 0;
      let height = 0;
      let animId = 0;
      let timerId = 0;
      let isIntersecting = true;
      let seeded = false;
      let colorStr = '';
      let nextPing = performance.now() + settingsRef.current.pingEvery * 1000;

      // Theme-aware color resolver
      const readColor = () => {
        if (settingsRef.current.color) {
          colorStr = settingsRef.current.color;
          return;
        }
        if (canvas) {
          const computed = window.getComputedStyle(canvas).color;
          if (computed && computed !== 'rgba(0, 0, 0, 0)' && computed !== 'transparent') {
            colorStr = computed;
            return;
          }
        }
        // Fallback to project's primary brand color
        colorStr = '#0059bb';
      };

      const addRing = (x: number, y: number, born: number) => {
        readColor();
        const rings = ringsRef.current;
        rings.push({ x, y, born });
        while (rings.length > settingsRef.current.maxRings) {
          rings.shift();
        }
      };

      const draw = (now: number) => {
        const s = settingsRef.current;
        const maxLife = (Math.hypot(width, height) + s.ringWidth) / s.speed;

        // Prune expired rings
        ringsRef.current = ringsRef.current.filter((r) => (now - r.born) / 1000 < maxLife);

        const activeRings = ringsRef.current.map((r) => {
          const elapsed = (now - r.born) / 1000;
          const radius = elapsed * s.speed;
          return {
            x: r.x,
            y: r.y,
            radius,
            reach: radius + s.ringWidth,
            fade: Math.max(0, 1 - elapsed / maxLife),
          };
        });

        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = colorStr;

        const cols = Math.ceil(width / s.spacing) + 1;
        const rows = Math.ceil(height / s.spacing) + 1;
        const offsetX = (width - (cols - 1) * s.spacing) / 2;
        const offsetY = (height - (rows - 1) * s.spacing) / 2;
        const boostedDots: number[] = []; // [x, y, intensity]

        // 1. Draw all standard base dots in a single batch path for performance
        ctx.globalAlpha = s.baseOpacity;
        ctx.beginPath();

        for (let c = 0; c < cols; c++) {
          const px = offsetX + c * s.spacing;
          for (let r = 0; r < rows; r++) {
            const py = offsetY + r * s.spacing;
            let intensity = 0;

            for (let i = 0; i < activeRings.length; i++) {
              const ring = activeRings[i];
              if (Math.abs(px - ring.x) > ring.reach || Math.abs(py - ring.y) > ring.reach) {
                continue;
              }
              const distToWave = Math.abs(Math.hypot(px - ring.x, py - ring.y) - ring.radius);
              if (distToWave >= s.ringWidth) continue;

              const norm = 1 - distToWave / s.ringWidth;
              // Smooth Hermite cubic interpolation
              const waveVal = norm * norm * (3 - 2 * norm) * ring.fade;
              if (waveVal > intensity) {
                intensity = waveVal;
              }
            }

            if (intensity < 0.01) {
              ctx.moveTo(px + s.dotRadius, py);
              ctx.arc(px, py, s.dotRadius, 0, TWO_PI);
            } else {
              boostedDots.push(px, py, intensity);
            }
          }
        }
        ctx.fill();

        // 2. Draw amplified wave crest dots
        for (let i = 0; i < boostedDots.length; i += 3) {
          const bx = boostedDots[i];
          const by = boostedDots[i + 1];
          const bi = boostedDots[i + 2] ?? 0;
          ctx.globalAlpha = s.baseOpacity + (1 - s.baseOpacity) * bi;
          ctx.beginPath();
          ctx.arc(bx, by, s.dotRadius * (1 + s.amplitude * bi), 0, TWO_PI);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };

      const resize = () => {
        const rect = container.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));

        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (!seeded) {
          seeded = true;
          const [minX, minY, maxX, maxY] = settingsRef.current.pingArea;
          if (settingsRef.current.seedPing && !motionQuery.matches) {
            addRing(
              width * (minX + (maxX - minX) * 0.68),
              height * (minY + (maxY - minY) * 0.34),
              performance.now() - 500
            );
          }
        }
        draw(performance.now());
      };

      const scheduleIdle = (delay: number) => {
        window.clearTimeout(timerId);
        timerId = window.setTimeout(() => tick(performance.now()), Math.max(16, delay));
      };

      const tick = (now: number) => {
        animId = 0;
        if (!isIntersecting || document.hidden) return;

        if (motionQuery.matches) {
          ringsRef.current = [];
          draw(now);
          return;
        }

        const s = settingsRef.current;
        if (s.pingEvery > 0 && now >= nextPing) {
          const [minX, minY, maxX, maxY] = s.pingArea;
          addRing(
            width * (minX + Math.random() * (maxX - minX)),
            height * (minY + Math.random() * (maxY - minY)),
            now
          );
          nextPing = now + s.pingEvery * 1000;
        }

        draw(now);

        if (ringsRef.current.length > 0) {
          animId = requestAnimationFrame(tick);
        } else if (s.pingEvery > 0) {
          scheduleIdle(nextPing - now);
        }
      };

      const wake = () => {
        if (!animId) {
          window.clearTimeout(timerId);
          animId = requestAnimationFrame(tick);
        }
      };

      onWakeRef.current = () => {
        readColor();
        nextPing = Math.min(nextPing, performance.now() + settingsRef.current.pingEvery * 1000);
        wake();
      };

      const onDown = (e: PointerEvent) => {
        if (!settingsRef.current.interactive || motionQuery.matches) return;
        const rect = container.getBoundingClientRect();
        addRing(e.clientX - rect.left, e.clientY - rect.top, performance.now());
        wake();
      };

      const onVisibility = () => {
        if (!document.hidden) wake();
      };

      const resizeObserver = new ResizeObserver(resize);
      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isIntersecting = entry?.isIntersecting ?? true;
          if (isIntersecting) wake();
        },
        { threshold: 0 }
      );

      const mutationObserver = new MutationObserver(() => onWakeRef.current());

      readColor();
      resize();
      resizeObserver.observe(container);
      intersectionObserver.observe(container);
      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });

      container.addEventListener('pointerdown', onDown);
      document.addEventListener('visibilitychange', onVisibility);
      motionQuery.addEventListener('change', wake);

      wake();

      return () => {
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        mutationObserver.disconnect();
        container.removeEventListener('pointerdown', onDown);
        document.removeEventListener('visibilitychange', onVisibility);
        motionQuery.removeEventListener('change', wake);
        cancelAnimationFrame(animId);
        window.clearTimeout(timerId);
        onWakeRef.current = () => {};
      };
    }, []);

    // Respond dynamically to props updates
    useEffect(() => {
      onWakeRef.current();
    }, [
      spacing,
      dotRadius,
      baseOpacity,
      color,
      pingEvery,
      speed,
      ringWidth,
      amplitude,
      interactive,
      maxRings,
      seedPing,
      pingArea,
    ]);

    return (
      <div
        ref={setContainerRef}
        data-slot="sonar-grid"
        className={cn('relative isolate overflow-hidden', interactive && 'cursor-crosshair', className)}
        {...props}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="text-primary pointer-events-none absolute inset-0 -z-10 size-full"
          style={color ? { color } : undefined}
        />
        {children}
      </div>
    );
  }
);

SonarGrid.displayName = 'SonarGrid';
