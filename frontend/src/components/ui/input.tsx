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
          <div className="absolute left-3 flex items-center pointer-events-none text-[#717786]">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-lg border border-[#c1c6d7] bg-white px-3 py-2 text-sm text-[#0b1c30] placeholder:text-[#717786]/60 transition-all duration-200 ease-out',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-1 focus-visible:border-transparent focus-visible:shadow-[0_0_0_3px_rgba(0,89,187,0.14)]',
            'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[#f8f9ff]',
            leftIcon && 'pl-9',
            rightIcon && 'pr-9',
            error && 'border-rose-500 text-rose-950 focus-visible:ring-rose-500 focus-visible:shadow-[0_0_0_3px_rgba(244,63,94,0.18)]',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 flex items-center text-[#717786]">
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
        <Search className="absolute left-3 size-4 text-[#717786] pointer-events-none shrink-0" />
        <input
          ref={ref}
          type="text"
          value={value}
          className={cn(
            'flex h-10 w-full rounded-lg border border-[#e5eeff] bg-white pl-9 pr-9 py-2 text-xs md:text-sm text-[#0b1c30] placeholder:text-[#717786]/70 shadow-xs transition-all duration-200 ease-out',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:border-transparent focus-visible:bg-white focus-visible:shadow-[0_0_0_3px_rgba(0,89,187,0.14)]',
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
              className="p-1 rounded-md text-[#717786] hover:text-[#0b1c30] hover:bg-[#eff4ff] transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
          {shortcut && !hasValue && (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-[#717786] bg-[#eff4ff] border border-[#dce9ff] rounded">
              {shortcut}
            </kbd>
          )}
        </div>
      </div>
    );
  }
);
SearchInput.displayName = 'SearchInput';
