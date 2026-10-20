import React from 'react';
import { Helmet } from 'react-helmet-async';

export interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  publishedTime?: string;
  modifiedTime?: string;
  schema?: Record<string, any> | Array<Record<string, any>>;
  noIndex?: boolean;
  keywords?: string[];
  googleVerification?: string;
  manualPrerenderReady?: boolean;
}

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://itkingdom.in').replace(/\/+$/, '');
const DEFAULT_OG_IMAGE = `${SITE_URL}/icon.svg`;

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  canonicalPath = '',
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  publishedTime,
  modifiedTime,
  schema,
  noIndex = false,
  keywords,
  googleVerification,
  manualPrerenderReady = false,
}) => {
  // Signal prerender engine that route component and SEO tags have mounted
  React.useEffect(() => {
    if (manualPrerenderReady) return;
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined') {
        (window as any).__PRERENDER_READY__ = true;
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      if (typeof window !== 'undefined') {
        (window as any).__PRERENDER_READY__ = false;
      }
    };
  }, [title, description, canonicalPath, manualPrerenderReady]);
  // Enforce title length <= 60 chars (accounting for HTML entity expansion like &amp;)
  const getRawEntityLength = (str: string) => str.replace(/&/g, '&amp;').length;
  let fullTitle = title.includes('IT Kingdom') ? title : `${title} | IT Kingdom`;
  if (getRawEntityLength(fullTitle) > 60) {
    if (getRawEntityLength(title) <= 60) {
      fullTitle = title;
    } else {
      let trimmed = fullTitle;
      while (getRawEntityLength(trimmed) > 57 && trimmed.length > 0) {
        trimmed = trimmed.slice(0, -1);
      }
      fullTitle = `${trimmed}...`;
    }
  }

  // Enforce description length 70-160 chars
  let finalDescription = description.trim();
  if (finalDescription.length < 70) {
    finalDescription = `${finalDescription} Professional chip-level laptop repair, CCTV and IT hardware support across Bengaluru.`;
  }
  if (finalDescription.length > 160) {
    finalDescription = `${finalDescription.slice(0, 157)}...`;
  }

  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath === '/' ? '' : normalizedPath}`;
  const gscCode = googleVerification || (import.meta.env.VITE_GSC_VERIFICATION as string);

  const schemaList = Array.isArray(schema) ? schema : schema ? [schema] : [];

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={finalDescription} />
      {canonicalPath !== undefined && <link rel="canonical" href={canonicalUrl} />}

      {noIndex ? (
        <meta name="robots" content="noindex,nofollow" />
      ) : (
        <meta name="robots" content="index,follow" />
      )}

      {gscCode && <meta name="google-site-verification" content={gscCode} />}
      {keywords && keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(', ')} />
      )}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:site_name" content="IT Kingdom" />

      {/* Article Specific Open Graph */}
      {ogType === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === 'article' && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data */}
      {schemaList.map((item, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEO;
