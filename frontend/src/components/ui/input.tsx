import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { Search, X } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', leftIcon, rightIcon, error, ...props }, ref) => {
    return (
      <div className="relative w-full flex items-center">
        {leftIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-xl border px-3 py-2 text-sm transition-all duration-150 ease-out',
            'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400',
            'dark:border-[#263750] dark:bg-[#111a2c] dark:text-slate-100 dark:placeholder:text-slate-500',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8] focus-visible:border-transparent',
            'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-[#0c1424]',
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            error && 'border-rose-500 text-rose-950 dark:text-rose-200 focus-visible:ring-rose-500',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 flex items-center text-slate-400 dark:text-slate-500">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export interface SearchInputProps extends Omit<InputProps, 'leftIcon' | 'rightIcon'> {
  onClear?: () => void;
  shortcut?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, value, onClear, shortcut, ...props }, ref) => {
    const hasValue = Boolean(value && String(value).length > 0);

    return (
      <div className="relative w-full flex items-center">
        <Search className="absolute left-3 size-4 text-slate-400 dark:text-slate-500 pointer-events-none shrink-0" />
        <input
          ref={ref}
          type="text"
          value={value}
          className={cn(
            'flex h-10 w-full rounded-xl border pl-9 pr-9 py-2 text-xs sm:text-sm shadow-2xs transition-all duration-150 ease-out',
            'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400',
            'dark:border-[#263750] dark:bg-[#111a2c] dark:text-slate-100 dark:placeholder:text-slate-500',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] dark:focus-visible:ring-[#38bdf8] focus-visible:border-transparent',
            'disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          {...props}
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {hasValue && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1a283f] transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
          {shortcut && !hasValue && (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#18253b] border border-slate-200 dark:border-[#223552] rounded">
              {shortcut}
            </kbd>
          )}
        </div>
      </div>
    );
  }
);
SearchInput.displayName = 'SearchInput';
