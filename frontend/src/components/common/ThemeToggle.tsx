import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Laptop, Check } from 'lucide-react';
import { useTheme, Theme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

export interface ThemeToggleProps {
  variant?: 'button' | 'dropdown' | 'segmented';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'button',
  size = 'md',
  className = '',
  showLabel = false,
}) => {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [dropdownOpen]);

  // Size classes
  const sizeClasses = {
    sm: 'h-8 px-2 text-xs rounded-lg',
    md: 'h-9 px-2.5 text-xs rounded-xl',
    lg: 'h-10 px-3.5 text-sm rounded-xl',
  }[size];

  const iconSizes = {
    sm: 'size-3.5',
    md: 'size-4',
    lg: 'size-4.5',
  }[size];

  // 1. Simple Single-Click Toggle Button (Default)
  if (variant === 'button') {
    const isDark = resolvedTheme === 'dark';
    const nextLabel = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';

    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={nextLabel}
        title={nextLabel}
        className={cn(
          'relative inline-flex items-center justify-center gap-2 border transition-all duration-200 select-none cursor-pointer',
          'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border-slate-200/90 shadow-2xs',
          'dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:text-slate-200 dark:hover:text-white dark:border-[#22334e] dark:shadow-none',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0b111e]',
          sizeClasses,
          className
        )}
      >
        <span className="relative flex items-center justify-center">
          {isDark ? (
            <Sun className={cn(iconSizes, 'text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45')} />
          ) : (
            <Moon className={cn(iconSizes, 'text-slate-700 transition-transform duration-300 -rotate-12 hover:rotate-0')} />
          )}
        </span>
        {showLabel && (
          <span className="font-semibold text-xs tracking-tight">
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </span>
        )}
      </button>
    );
  }

  // 2. Segmented Pill Control (e.g. for Settings or Footer)
  if (variant === 'segmented') {
    const options: { value: Theme; label: string; icon: React.ReactNode }[] = [
      { value: 'light', label: 'Light', icon: <Sun className="size-3.5" /> },
      { value: 'dark', label: 'Dark', icon: <Moon className="size-3.5" /> },
      { value: 'system', label: 'System', icon: <Laptop className="size-3.5" /> },
    ];

    return (
      <div
        className={cn(
          'inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#101827] border border-slate-200 dark:border-slate-800 shadow-2xs',
          className
        )}
        role="group"
        aria-label="Theme selection"
      >
        {options.map((opt) => {
          const isActive = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTheme(opt.value)}
              aria-pressed={isActive}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer',
                isActive
                  ? 'bg-white dark:bg-[#1f293d] text-[#0059bb] dark:text-[#38bdf8] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              )}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // 3. Dropdown Menu Trigger
  return (
    <div className={cn('relative inline-block text-left', className)} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-label="Change display theme"
        aria-haspopup="menu"
        aria-expanded={dropdownOpen}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 border transition-all duration-200 cursor-pointer',
          'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border-slate-200/90',
          'dark:bg-[#131d2e] dark:hover:bg-[#1c2b42] dark:text-slate-200 dark:hover:text-white dark:border-[#22334e]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8]',
          sizeClasses
        )}
      >
        {resolvedTheme === 'dark' ? (
          <Sun className={cn(iconSizes, 'text-amber-400')} />
        ) : (
          <Moon className={cn(iconSizes, 'text-slate-700')} />
        )}
        {showLabel && (
          <span className="capitalize font-medium">{theme}</span>
        )}
      </button>

      {dropdownOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-36 rounded-xl bg-white dark:bg-[#131d2e] border border-slate-200 dark:border-[#22334e] shadow-xl py-1 z-50 text-xs animate-in fade-in zoom-in-95"
        >
          {(['light', 'dark', 'system'] as Theme[]).map((t) => {
            const isSelected = theme === t;
            return (
              <button
                key={t}
                type="button"
                role="menuitem"
                onClick={() => {
                  setTheme(t);
                  setDropdownOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 text-left capitalize transition-colors cursor-pointer',
                  isSelected
                    ? 'text-[#0059bb] dark:text-[#38bdf8] font-bold bg-blue-50/70 dark:bg-[#1b2b45]'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#18253b]'
                )}
              >
                <span className="flex items-center gap-2">
                  {t === 'light' && <Sun className="size-3.5 text-amber-500" />}
                  {t === 'dark' && <Moon className="size-3.5 text-blue-400" />}
                  {t === 'system' && <Laptop className="size-3.5 text-slate-400" />}
                  <span>{t}</span>
                </span>
                {isSelected && <Check className="size-3.5 text-[#0059bb] dark:text-[#38bdf8]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
