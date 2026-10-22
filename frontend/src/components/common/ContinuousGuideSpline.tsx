import React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'motion/react';

interface ContinuousGuideSplineProps {
  className?: string;
}

export const ContinuousGuideSpline: React.FC<ContinuousGuideSplineProps> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 bottom-0 left-4 sm:left-8 z-30 hidden xl:flex flex-col items-center w-6 ${className}`}
    >
      {/* Top Origin Node */}
      <div className="w-2.5 h-2.5 rounded-full bg-[#0059bb] ring-4 ring-[#0059bb]/20 shadow-[0_0_12px_#0059bb]" />

      {/* Dynamic Trace Line */}
      <div className="relative flex-1 w-[2px] bg-gradient-to-b from-[#0059bb]/20 via-[#cd4811]/20 to-[#0059bb]/20 my-1 overflow-hidden">
        <motion.div
          style={{ scaleY, transformOrigin: 'top' }}
          className="absolute inset-0 w-full bg-gradient-to-b from-[#0059bb] via-[#0070ea] to-[#cd4811] shadow-[0_0_8px_#0059bb]"
        />
      </div>

      {/* Traveling Photon Pulse */}
      <motion.div
        animate={{
          y: ['0%', '1000%'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 4.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="w-2 h-2 rounded-full bg-[#cd4811] shadow-[0_0_10px_#cd4811] absolute top-20"
      />

      {/* Bottom Anchor Node */}
      <div className="w-2 h-2 rounded-full bg-[#cd4811]/40 border border-[#cd4811]" />
    </div>
  );
};
