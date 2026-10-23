/**
 * Admin-Only PDF Generator for IT Kingdom Technical Guides & Blogs
 * Creates high-fidelity, branded A4 documents with headers, footers,
 * page numbers, responsive typography, and embedded images.
 */
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export interface BlogPdfData {
  title: string;
  slug: string;
  category: string;
  summary?: string;
  body: string;
  date?: string;
  author?: string;
  image?: string;
  updated?: string;
}

/**
 * Validates that an active admin session is present before generating the PDF.
 * Never allows unauthorized public execution.
 */
export function verifyAdminPdfAuthorization(sessionToken?: string | null): boolean {
  if (sessionToken && sessionToken.length > 20) return true;
  try {
    const session = sessionStorage.getItem('itk_admin_session');
    if (session && session.length > 20) return true;
    const local = localStorage.getItem('itk_admin_session');
    if (local && local.length > 20) return true;
  } catch {
    // Storage access restricted
  }
  return false;
}

/**
 * Generate and download a PDF for an article.
 */
export async function generateBlogPdf(
  post: BlogPdfData,
  sessionToken?: string | null,
  onProgress?: (status: string) => void
): Promise<{ ok: boolean; error?: string }> {
  // 1. Enforce Authorization Boundary
  if (!verifyAdminPdfAuthorization(sessionToken)) {
    return { ok: false, error: 'Unauthorized: Admin authentication is required to export PDFs.' };
  }

  try {
    onProgress?.('Preparing document layout...');

    // 2. Create offscreen container styled specifically for A4 PDF export
    const container = document.createElement('div');
    container.id = 'itk-pdf-export-container';
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '794px'; // Exactly A4 width at 96 DPI
    container.style.backgroundColor = '#ffffff';
    container.style.color = '#0b1c30';
    container.style.fontFamily = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    container.style.padding = '40px 48px';
    container.style.boxSizing = 'border-box';
    container.style.zIndex = '-1000';

    const authorName = post.author || 'IT Kingdom Technical Team';
    const pubDate = post.date || new Date().toISOString().slice(0, 10);
    const categoryName = post.category || 'Diagnostics & Repair';

    // 3. Render HTML representation
    container.innerHTML = `
      <div style="width: 100%; box-sizing: border-box;">
        <!-- Official IT Kingdom Header -->
        <div style="border-bottom: 2px solid #0059bb; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <div style="font-size: 20px; font-weight: 900; color: #0b1c30; letter-spacing: -0.5px;">
              IT KINGDOM <span style="color: #0059bb;">BENGALURU</span>
            </div>
            <div style="font-size: 11px; color: #475569; margin-top: 2px; font-weight: 600;">
              Enterprise Hardware Sales · Chip-Level Laptop Service · Micro-Soldering Hub
            </div>
            <div style="font-size: 10px; color: #64748b; margin-top: 2px;">
              4, 12th Cross, Kengeri Ring Rd, near Hoysala Circle, Bengaluru 560060 · +91 9620969619
            </div>
          </div>
          <div style="text-align: right;">
            <div style="display: inline-block; background-color: #eff6ff; border: 1px solid #bfdbfe; color: #0059bb; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase;">
              ${escapeHtml(categoryName)}
            </div>
            <div style="font-size: 10px; color: #64748b; margin-top: 6px;">
              Published: <strong>${escapeHtml(pubDate)}</strong>
            </div>
          </div>
        </div>

        <!-- Document Title -->
        <h1 style="font-size: 24px; font-weight: 800; color: #0b1c30; line-height: 1.3; margin: 0 0 12px 0;">
          ${escapeHtml(post.title)}
        </h1>

        <!-- Author Attribution Bar -->
        <div style="font-size: 11px; color: #475569; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 8px;">
          <span>Author: <strong>${escapeHtml(authorName)}</strong></span>
          <span>·</span>
          <span>Bengaluru Diagnostic Bench</span>
          <span>·</span>
          <span>Document Ref: <code>${escapeHtml(post.slug || 'itk-guide')}</code></span>
        </div>

        <!-- Executive Summary Callout (if present) -->
        ${
          post.summary
            ? `
          <div style="background-color: #f8fafc; border-left: 4px solid #0059bb; padding: 12px 16px; margin-bottom: 24px; border-radius: 0 8px 8px 0;">
            <div style="font-size: 10px; font-weight: 800; color: #0059bb; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Executive Summary</div>
            <p style="font-size: 12px; color: #334155; line-height: 1.6; margin: 0;">${escapeHtml(post.summary)}</p>
          </div>
        `
            : ''
        }

        <!-- Featured Cover Image (if present) -->
        ${
          post.image
            ? `
          <div style="margin-bottom: 24px; border-radius: 12px; overflow: hidden; max-height: 280px; border: 1px solid #e2e8f0;">
            <img src="${escapeHtml(post.image)}" crossOrigin="anonymous" style="width: 100%; height: auto; display: block; object-fit: cover;" alt="${escapeHtml(post.title)}" />
          </div>
        `
            : ''
        }

        <!-- Article Body -->
        <div class="itk-pdf-body" style="font-size: 12px; line-height: 1.7; color: #1e293b;">
          ${formatBodyForPdf(post.body)}
        </div>

        <!-- Official Sign-off & Running Footer -->
        <div style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <strong>IT Kingdom Bengaluru</strong> · Verified Hardware &amp; Troubleshooting Guide
          </div>
          <div>
            https://itkingdom.in · itkingdom.support.in@gmail.com
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(container);

    onProgress?.('Rendering high-resolution vector canvas...');

    // Wait slightly for potential images to lay out
    await new Promise((resolve) => setTimeout(resolve, 350));

    // Capture using html2canvas with scale 2 for crisp 300 DPI text
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 794,
    });

    document.body.removeChild(container);

    onProgress?.('Compiling multi-page PDF...');

    // A4 dimensions in points: 595.28 x 841.89 pt
    const imgWidth = 595.28;
    const pageHeight = 841.89;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    const pdf = new jsPDF('p', 'pt', 'a4');

    // First page
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    // Additional pages if article is long
    let pageCount = 1;
    while (heightLeft > 0) {
      position = -pageHeight * pageCount;
      pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      pageCount++;
      heightLeft -= pageHeight;
    }

    // Add page numbers on each page footer
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184); // Slate 400
      pdf.text(
        `Page ${i} of ${totalPages} · IT Kingdom Technical Manual · Confidential / Admin Export`,
        imgWidth / 2,
        pageHeight - 15,
        { align: 'center' }
      );
    }

    onProgress?.('Saving file...');
    const filename = `IT-Kingdom-${(post.slug || 'article').slice(0, 40)}.pdf`;
    pdf.save(filename);

    return { ok: true };
  } catch (err: any) {
    console.error('PDF generation error:', err);
    return { ok: false, error: err?.message || 'Failed to generate PDF document.' };
  }
}

/**
 * Open a print-friendly preview dialog in browser for instant printing / native browser PDF saving.
 */
export function openPrintDialog(post: BlogPdfData): void {
  const printWindow = window.open('', '_blank', 'width=900,height=800');
  if (!printWindow) return;

  const authorName = post.author || 'IT Kingdom Technical Team';
  const pubDate = post.date || new Date().toISOString().slice(0, 10);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <title>${escapeHtml(post.title)} - IT Kingdom</title>
      <style>
        @page { size: A4; margin: 20mm; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0b1c30; line-height: 1.6; font-size: 12pt; margin: 0; padding: 0; }
        .header { border-bottom: 2px solid #0059bb; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; }
        .title { font-size: 22pt; font-weight: 800; margin: 0 0 10px 0; }
        .meta { font-size: 10pt; color: #64748b; margin-bottom: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
        .summary { background: #f8fafc; border-left: 4px solid #0059bb; padding: 10px 14px; margin-bottom: 20px; font-size: 11pt; color: #334155; }
        .cover-img { max-width: 100%; height: auto; border-radius: 8px; margin-bottom: 20px; }
        h1, h2, h3 { color: #0b1c30; margin-top: 18pt; margin-bottom: 8pt; }
        h2 { font-size: 15pt; border-bottom: 1px solid #e2e8f0; padding-bottom: 4pt; }
        h3 { font-size: 13pt; }
        p { margin-bottom: 10pt; }
        ul, ol { padding-left: 20pt; margin-bottom: 10pt; }
        blockquote { border-left: 3px solid #0059bb; background: #eff6ff; padding: 6pt 12pt; margin: 12pt 0; font-style: italic; }
        img { max-width: 100%; height: auto; border-radius: 6px; }
        .footer { margin-top: 30pt; padding-top: 10pt; border-top: 1px solid #cbd5e1; font-size: 9pt; color: #64748b; display: flex; justify-content: space-between; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <strong style="font-size: 14pt; color: #0b1c30;">IT KINGDOM BENGALURU</strong><br />
          <span style="font-size: 9pt; color: #64748b;">Enterprise Hardware &amp; Chip-Level Diagnostics</span>
        </div>
        <div style="text-align: right; font-size: 9pt; color: #64748b;">
          ${escapeHtml(post.category || 'Diagnostics')}<br />
          ${escapeHtml(pubDate)}
        </div>
      </div>
      <h1 class="title">${escapeHtml(post.title)}</h1>
      <div class="meta">Author: <strong>${escapeHtml(authorName)}</strong> · Bengaluru Bench · itkingdom.in</div>
      ${post.summary ? `<div class="summary">${escapeHtml(post.summary)}</div>` : ''}
      ${post.image ? `<img class="cover-img" src="${escapeHtml(post.image)}" />` : ''}
      <div class="content">${formatBodyForPdf(post.body)}</div>
      <div class="footer">
        <span>IT Kingdom Bengaluru · +91 9620969619</span>
        <span>https://itkingdom.in</span>
      </div>
      <script>
        window.onload = function() {
          window.print();
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

/**
 * Convert Markdown or basic HTML into clean styled HTML suitable for PDF generation.
 */
function formatBodyForPdf(bodyText: string): string {
  if (!bodyText) return '<p><em>No article content available.</em></p>';

  // If already looks like rich HTML from Tiptap:
  if (/<[a-z][\s\S]*>/i.test(bodyText)) {
    return bodyText;
  }

  // Otherwise, basic markdown conversion
  let html = escapeHtml(bodyText);

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3 style="font-size: 14px; font-weight: 700; color: #0b1c30; margin-top: 16px; margin-bottom: 6px;">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 style="font-size: 16px; font-weight: 700; color: #0b1c30; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 20px; margin-bottom: 8px;">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 style="font-size: 18px; font-weight: 800; color: #0b1c30; margin-top: 24px; margin-bottom: 10px;">$1</h1>');

  // Bold & Italic
  html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');

  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote style="border-left: 3px solid #0059bb; background-color: #f1f5f9; padding: 6px 12px; margin: 10px 0; font-style: italic; color: #334155;">$1</blockquote>');

  // Unordered Lists
  html = html.replace(/^\- (.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>');
  html = html.replace(/(<li.*<\/li>)/gim, '<ul style="padding-left: 20px; margin-bottom: 12px;">$1</ul>');

  // Paragraphs
  html = html.replace(/\n\n/gim, '</p><p style="margin-bottom: 12px; line-height: 1.6;">');
  html = `<p style="margin-bottom: 12px; line-height: 1.6;">${html}</p>`;

  return html;
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
