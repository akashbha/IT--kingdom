import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';
import { SPRING_PRESETS } from '../../lib/motion';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface SegmentedTabsProps {
  tabs: TabItem[] | string[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  size?: 'sm' | 'default';
  fullWidth?: boolean;
}

export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
  size = 'default',
  fullWidth = false,
}) => {
  const normalizedTabs: TabItem[] = tabs.map((t) =>
    typeof t === 'string' ? { id: t, label: t } : t
  );
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      className={cn(
        'relative inline-flex items-center gap-1 p-1 bg-[#eff4ff] border border-[#dce9ff] rounded-xl select-none max-w-full overflow-x-auto no-scrollbar',
        fullWidth && 'w-full grid',
        fullWidth && normalizedTabs.length > 0 && `grid-cols-${normalizedTabs.length}`,
        className
      )}
    >
      {normalizedTabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative inline-flex items-center justify-center gap-1.5 font-semibold cursor-pointer rounded-lg whitespace-nowrap z-10 transition-colors duration-150',
              size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs sm:text-sm',
              isActive
                ? 'text-[#0059bb] font-bold'
                : 'text-[#414754] hover:text-[#0b1c30]',
              fullWidth && 'w-full'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={shouldReduceMotion ? undefined : 'segmentedTabIndicator'}
                className="absolute inset-0 bg-white rounded-lg shadow-xs -z-10"
                transition={SPRING_PRESETS.snappy}
              />
            )}
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'ml-1 px-1.5 py-0.2 rounded-full text-[10px]',
                  isActive
                    ? 'bg-[#0059bb]/10 text-[#0059bb]'
                    : 'bg-[#dce9ff] text-[#49617f]'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedTabs;
