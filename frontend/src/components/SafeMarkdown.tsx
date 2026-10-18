import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Strict URL sanitizer for Markdown links:
 * ONLY allows http, https, mailto, tel, and safe local anchor/path links.
 * Blocks javascript:, data:, vbscript:, and other executable pseudo-protocols.
 */
export function safeUrlTransform(url: string): string {
  const trimmed = (url || '').trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose prose-slate max-w-none text-[#1e293b] leading-relaxed ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={safeUrlTransform}
        components={{
          a: ({ href, children, ...props }) => {
            const isExternal = typeof href === 'string' && /^https?:\/\//i.test(href);
            return (
              <a
                href={href || '#'}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2 transition-colors"
                {...props}
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt, ...props }) => (
            <img
              src={src || ''}
              alt={alt || 'IT Kingdom'}
              loading="lazy"
              width={800}
              height={450}
              className="rounded-xl max-w-full h-auto my-6 shadow-md border border-slate-200"
              {...props}
            />
          ),
          h1: ({ children, ...props }) => (
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mt-8 mb-4 tracking-tight" {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="text-xl sm:text-2xl font-bold text-[#0b1c30] mt-7 mb-3 tracking-tight border-b border-slate-100 pb-2" {...props}>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-lg sm:text-xl font-bold text-[#0b1c30] mt-6 mb-2" {...props}>
              {children}
            </h3>
          ),
          p: ({ children, ...props }) => (
            <p className="mb-4 text-sm sm:text-base leading-relaxed text-slate-700" {...props}>
              {children}
            </p>
          ),
          ul: ({ children, ...props }) => (
            <ul className="list-disc list-inside mb-4 space-y-1.5 text-sm sm:text-base text-slate-700 pl-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="list-decimal list-inside mb-4 space-y-1.5 text-sm sm:text-base text-slate-700 pl-2" {...props}>
              {children}
            </ol>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote className="border-l-4 border-blue-500 pl-4 py-1 italic bg-blue-50/50 rounded-r-lg my-4 text-slate-700" {...props}>
              {children}
            </blockquote>
          ),
          code: ({ children, ...props }) => (
            <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
