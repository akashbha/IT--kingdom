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

function slugifyText(text: React.ReactNode): string {
  if (typeof text === 'string') {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
  }
  if (Array.isArray(text)) {
    return text.map(slugifyText).join('');
  }
  if (React.isValidElement(text) && text.props) {
    return slugifyText((text.props as any).children);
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
          a: ({ href, children, node, ...props }: any) => {
            const isExternal = typeof href === 'string' && /^https?:\/\//i.test(href);
            return (
              <a
                href={href || '#'}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="text-[#0059bb] hover:text-[#003e82] font-semibold underline underline-offset-2 transition-colors"
                {...props}
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt, node, ...props }: any) => (
            <figure className="my-6">
              <img
                src={src || ''}
                alt={alt || 'IT Kingdom technical illustration'}
                loading="lazy"
                width={800}
                height={450}
                className="rounded-2xl max-w-full h-auto shadow-sm border border-slate-200"
                {...props}
              />
              {alt && (
                <figcaption className="text-xs text-center text-slate-500 mt-2 italic font-normal">
                  {alt}
                </figcaption>
              )}
            </figure>
          ),
          h1: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h1 id={id} className="scroll-mt-28 text-2xl sm:text-3xl font-extrabold text-[#0b1c30] mt-8 mb-4 tracking-tight" {...props}>
                {children}
              </h1>
            );
          },
          h2: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h2 id={id} className="scroll-mt-28 text-xl sm:text-2xl font-bold text-[#0b1c30] mt-8 mb-3 tracking-tight border-b border-[#e5eeff] pb-2" {...props}>
                {children}
              </h2>
            );
          },
          h3: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h3 id={id} className="scroll-mt-28 text-lg sm:text-xl font-bold text-[#0b1c30] mt-6 mb-2 tracking-tight" {...props}>
                {children}
              </h3>
            );
          },
          p: ({ children, node, ...props }: any) => (
            <p className="mb-4 text-sm sm:text-base leading-relaxed text-[#414754]" {...props}>
              {children}
            </p>
          ),
          ul: ({ children, node, ...props }: any) => (
            <ul className="list-disc list-inside mb-4 space-y-2 text-sm sm:text-base text-[#414754] pl-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, node, ...props }: any) => (
            <ol className="list-decimal list-inside mb-4 space-y-2 text-sm sm:text-base text-[#414754] pl-2" {...props}>
              {children}
            </ol>
          ),
          blockquote: ({ children, node, ...props }: any) => (
            <blockquote className="border-l-4 border-[#0059bb] pl-4 py-2 italic bg-[#eff4ff] rounded-r-xl my-5 text-[#213145]" {...props}>
              {children}
            </blockquote>
          ),
          code: ({ children, node, ...props }: any) => (
            <code className="bg-[#eff4ff] text-[#003875] px-1.5 py-0.5 rounded text-xs font-mono border border-[#dce9ff]" {...props}>
              {children}
            </code>
          ),
          table: ({ children, node, ...props }: any) => (
            <div className="overflow-x-auto my-6 rounded-xl border border-[#e5eeff]">
              <table className="min-w-full divide-y divide-[#e5eeff] text-left text-xs sm:text-sm text-[#414754]" {...props}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children, node, ...props }: any) => (
            <thead className="bg-[#f0f4fa] text-[#0b1c30] font-bold uppercase text-[11px] tracking-wider" {...props}>
              {children}
            </thead>
          ),
          tbody: ({ children, node, ...props }: any) => (
            <tbody className="divide-y divide-[#f0f4fa] bg-white" {...props}>
              {children}
            </tbody>
          ),
          th: ({ children, node, ...props }: any) => (
            <th className="px-4 py-3" {...props}>
              {children}
            </th>
          ),
          td: ({ children, node, ...props }: any) => (
            <td className="px-4 py-3 whitespace-normal" {...props}>
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
