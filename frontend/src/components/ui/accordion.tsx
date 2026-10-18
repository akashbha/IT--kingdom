import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';
import { ChevronDown } from 'lucide-react';
import { TRANSITION_EASE } from '../../lib/motion';

export interface AccordionItemData {
  id: string;
  title: string;
  badge?: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string;
  allowMultiple?: boolean;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  defaultOpenId,
  allowMultiple = false,
  className,
}) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenId ? [defaultOpenId] : []);
  const shouldReduceMotion = useReducedMotion();

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((i) => i !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div className={cn('space-y-3 w-full', className)}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);

        return (
          <div
            key={item.id}
            className={cn(
              'border rounded-xl transition-all duration-200 overflow-hidden bg-white',
              isOpen
                ? 'border-[#0059bb]/40 shadow-sm ring-1 ring-[#0059bb]/10'
                : 'border-[#e5eeff] hover:border-[#cbdbf5]'
            )}
          >
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between p-4 sm:p-5 text-left transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3 pr-4">
                <span
                  className={cn(
                    'font-headline font-semibold text-sm sm:text-base leading-snug transition-colors',
                    isOpen ? 'text-[#0059bb]' : 'text-[#0b1c30]'
                  )}
                >
                  {item.title}
                </span>
                {item.badge && (
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#eff4ff] text-[#0059bb] border border-[#dce9ff]">
                    {item.badge}
                  </span>
                )}
              </div>
              <motion.div
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2, ease: TRANSITION_EASE }}
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors',
                  isOpen
                    ? 'bg-[#eff4ff] text-[#0059bb]'
                    : 'bg-[#f8f9ff] text-[#717786]'
                )}
              >
                <ChevronDown className="size-4" />
              </motion.div>
            </button>

            {shouldReduceMotion ? (
              isOpen && (
                <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs sm:text-sm text-[#414754] leading-relaxed border-t border-[#eff4ff] pt-3">
                  {item.content}
                </div>
              )
            ) : (
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: 'auto',
                      opacity: 1,
                      transition: {
                        height: { duration: 0.28, ease: TRANSITION_EASE },
                        opacity: { duration: 0.2, delay: 0.05 },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: {
                        height: { duration: 0.22, ease: TRANSITION_EASE },
                        opacity: { duration: 0.15 },
                      },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs sm:text-sm text-[#414754] leading-relaxed border-t border-[#eff4ff] pt-3">
                      {item.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Accordion;
