import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DOMPurify from 'dompurify';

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

/**
 * Sanitizes rich-text HTML using DOMPurify with strict whitelist.
 * Protects against XSS, script injection, and executable protocols.
 */
export function sanitizeHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'p',
      'span',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'strike',
      'a',
      'ul',
      'ol',
      'li',
      'blockquote',
      'hr',
      'br',
      'img',
      'figure',
      'figcaption',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'code',
      'pre',
      'mark',
    ],
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'src',
      'alt',
      'title',
      'width',
      'height',
      'class',
      'style',
      'id',
      'data-align',
    ],
    ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  });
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
  if (!content) {
    return null;
  }

  // Detect whether content is Rich HTML (from Tiptap/WYSIWYG) or Markdown
  const isHtml = /<\s*(?:p|h[1-6]|ul|ol|li|blockquote|table|figure|div|img|hr)\b[^>]*>/i.test(content);

  if (isHtml) {
    const cleanHtml = sanitizeHtml(content);
    return (
      <div
        className={`prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed [&_h1]:text-2xl [&_h1]:sm:text-3xl [&_h1]:font-extrabold [&_h1]:text-slate-900 dark:[&_h1]:text-slate-100 [&_h1]:mt-8 [&_h1]:mb-4 [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 dark:[&_h2]:text-slate-100 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:border-b [&_h2]:border-slate-200 dark:[&_h2]:border-slate-800 [&_h2]:pb-2 [&_h3]:text-lg [&_h3]:sm:text-xl [&_h3]:font-bold [&_h3]:text-slate-900 dark:[&_h3]:text-slate-100 [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:mb-4 [&_p]:text-sm [&_p]:sm:text-base [&_p]:leading-relaxed [&_p]:text-slate-600 dark:[&_p]:text-slate-400 [&_ul]:list-disc [&_ul]:list-inside [&_ul]:mb-4 [&_ul]:space-y-2 [&_ul]:pl-2 [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:mb-4 [&_ol]:space-y-2 [&_ol]:pl-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#0059bb] dark:[&_blockquote]:border-blue-400 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_blockquote]:bg-blue-50/70 dark:[&_blockquote]:bg-slate-800/80 [&_blockquote]:rounded-r-xl [&_blockquote]:my-5 [&_blockquote]:text-slate-800 dark:[&_blockquote]:text-slate-200 [&_a]:text-[#0059bb] dark:[&_a]:text-blue-400 [&_a]:hover:text-[#003e82] dark:[&_a]:hover:text-blue-300 [&_a]:underline [&_a]:underline-offset-2 [&_a]:font-semibold [&_img]:rounded-2xl [&_img]:max-w-full [&_img]:h-auto [&_img]:shadow-sm [&_img]:border [&_img]:border-slate-200 dark:[&_img]:border-slate-700 [&_img]:my-6 ${className}`}
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    );
  }

  return (
    <div className={`prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed ${className}`}>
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
                className="text-[#0059bb] dark:text-blue-400 hover:text-[#003e82] dark:hover:text-blue-300 font-semibold underline underline-offset-2 transition-colors"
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
                className="rounded-2xl max-w-full h-auto shadow-sm border border-slate-200 dark:border-slate-700"
                {...props}
              />
              {alt && (
                <figcaption className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2 italic font-normal">
                  {alt}
                </figcaption>
              )}
            </figure>
          ),
          h1: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h1 id={id} className="scroll-mt-28 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-8 mb-4 tracking-tight" {...props}>
                {children}
              </h1>
            );
          },
          h2: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h2 id={id} className="scroll-mt-28 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-3 tracking-tight border-b border-slate-200 dark:border-slate-800 pb-2" {...props}>
                {children}
              </h2>
            );
          },
          h3: ({ children, node, ...props }: any) => {
            const id = slugifyText(children);
            return (
              <h3 id={id} className="scroll-mt-28 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-6 mb-2 tracking-tight" {...props}>
                {children}
              </h3>
            );
          },
          p: ({ children, node, ...props }: any) => (
            <p className="mb-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400" {...props}>
              {children}
            </p>
          ),
          ul: ({ children, node, ...props }: any) => (
            <ul className="list-disc list-inside mb-4 space-y-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 pl-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, node, ...props }: any) => (
            <ol className="list-decimal list-inside mb-4 space-y-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 pl-2" {...props}>
              {children}
            </ol>
          ),
          blockquote: ({ children, node, ...props }: any) => (
            <blockquote className="border-l-4 border-[#0059bb] dark:border-blue-400 pl-4 py-2 italic bg-blue-50/70 dark:bg-slate-800/80 rounded-r-xl my-5 text-slate-800 dark:text-slate-200" {...props}>
              {children}
            </blockquote>
          ),
          code: ({ children, node, ...props }: any) => (
            <code className="bg-blue-50 dark:bg-slate-800 text-blue-800 dark:text-blue-300 px-1.5 py-0.5 rounded text-xs font-mono border border-blue-100 dark:border-slate-700" {...props}>
              {children}
            </code>
          ),
          table: ({ children, node, ...props }: any) => (
            <div className="overflow-x-auto my-6 rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs sm:text-sm text-slate-600 dark:text-slate-400" {...props}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children, node, ...props }: any) => (
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold uppercase text-[11px] tracking-wider" {...props}>
              {children}
            </thead>
          ),
          tbody: ({ children, node, ...props }: any) => (
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900" {...props}>
              {children}
            </tbody>
          ),
          th: ({ children, node, ...props }: any) => (
            <th className="px-4 py-3 text-slate-900 dark:text-slate-100 font-bold" {...props}>
              {children}
            </th>
          ),
          td: ({ children, node, ...props }: any) => (
            <td className="px-4 py-3 whitespace-normal text-slate-700 dark:text-slate-300" {...props}>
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
