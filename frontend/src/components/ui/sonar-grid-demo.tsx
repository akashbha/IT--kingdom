import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SonarGrid } from '@/components/ui/sonar-grid';

const defaultSettings = {
  ringWidth: 90,
  speed: 260,
  amplitude: 2.2,
  pingEvery: 2.4,
  interactive: true,
  spacing: 26,
  baseOpacity: 0.28,
  useThemeColor: true,
  color: '#0059bb',
  eyebrow: 'Live Bengaluru Fleet Telemetry',
  headline: 'Signals, not noise.',
  subline: 'Every ping reflects real-time dispatch routes and lab diagnostic statuses across Bengaluru. Tap anywhere to ping.',
};

export interface SonarGridDemoProps extends Partial<typeof defaultSettings> {
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
  className?: string;
}

export function SonarGridDemo(props: SonarGridDemoProps) {
  const s = { ...defaultSettings, ...props };
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <SonarGrid
      id="sonar-grid-demo"
      ringWidth={s.ringWidth}
      speed={s.speed}
      amplitude={s.amplitude}
      pingEvery={s.pingEvery}
      interactive={s.interactive}
      spacing={s.spacing}
      baseOpacity={s.baseOpacity}
      color={s.useThemeColor ? undefined : s.color}
      pingArea={[0.22, 0.18, 0.78, 0.82]}
      className={props.className || 'bg-background flex min-h-[max(500px,65svh)] w-full flex-col'}
    >
      {/* Soft backdrop wash behind the copy keeps it legible while rings pass underneath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_40%_35%_at_50%_50%,var(--color-surface)_0%,transparent_100%)]"
      />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-8 py-16 text-center">
        <div className="flex max-w-2xl flex-col items-center">
          <motion.p
            {...enter(0)}
            className="text-[#414754] border-[#cbdbf5] mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium bg-white/80 backdrop-blur-sm"
          >
            <span aria-hidden="true" className="bg-[#0059bb] size-1.5 rounded-full animate-ping" />
            {s.eyebrow}
          </motion.p>
          <motion.h2
            {...enter(0.08)}
            className="text-[#0b1c30] text-4xl sm:text-5xl md:text-6xl font-headline font-extrabold tracking-tight text-balance"
          >
            {s.headline}
          </motion.h2>
          <motion.p
            {...enter(0.16)}
            className="text-[#414754] mt-5 max-w-xl text-base sm:text-lg leading-relaxed"
          >
            {s.subline}
          </motion.p>
          <motion.div
            {...enter(0.24)}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              id="cta-primary"
              onClick={s.onPrimaryClick}
              className="group bg-[#cd4811] hover:bg-[#a73400] text-white inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-md transition-all duration-200 outline-none hover:shadow-lg active:scale-95"
            >
              Request Rapid Dispatch
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
            <button
              type="button"
              id="cta-secondary"
              onClick={s.onSecondaryClick}
              className="bg-white/90 text-[#0b1c30] border border-[#cbdbf5] hover:bg-[#eff4ff] inline-flex h-11 cursor-pointer items-center rounded-full px-6 text-sm font-semibold backdrop-blur shadow-sm transition-all duration-200 outline-none active:scale-95"
            >
              Explore Hub Network
            </button>
          </motion.div>
        </div>
      </div>
    </SonarGrid>
  );
}

export default SonarGridDemo;
