/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileQuickActions } from './components/MobileQuickActions';
import { ScrollProgress } from './components/ui/scroll-progress';
import { CartProvider } from './context/CartContext';

// Code-split modals for on-demand bundle loading
const RepairBookingModal = React.lazy(() => import('./components/RepairBookingModal').then((m) => ({ default: m.RepairBookingModal })));
const ArticleModal = React.lazy(() => import('./components/ArticleModal').then((m) => ({ default: m.ArticleModal })));
const TrackTokenModal = React.lazy(() => import('./components/TrackTokenModal').then((m) => ({ default: m.TrackTokenModal })));

// Code-split route screens for performance
const HomeScreen = React.lazy(() => import('./screens/HomeScreen').then((m) => ({ default: m.HomeScreen })));
const ServicesScreen = React.lazy(() => import('./screens/ServicesScreen').then((m) => ({ default: m.ServicesScreen })));
const ServiceDetailScreen = React.lazy(() => import('./screens/ServiceDetailScreen').then((m) => ({ default: m.ServiceDetailScreen })));
const ShopPage = React.lazy(() => import('./pages/shop/Shop'));
const CategoryPage = React.lazy(() => import('./pages/shop/Category'));
const DesktopQuoteScreen = React.lazy(() => import('./screens/DesktopQuoteScreen').then((m) => ({ default: m.DesktopQuoteScreen })));
const AccessoriesScreen = React.lazy(() => import('./screens/AccessoriesScreen').then((m) => ({ default: m.AccessoriesScreen })));
const CorporateScreen = React.lazy(() => import('./screens/CorporateScreen').then((m) => ({ default: m.CorporateScreen })));
const CoverageScreen = React.lazy(() => import('./screens/CoverageScreen').then((m) => ({ default: m.CoverageScreen })));
const BlogScreen = React.lazy(() => import('./screens/BlogScreen').then((m) => ({ default: m.BlogScreen })));
const BlogPostScreen = React.lazy(() => import('./screens/BlogPostScreen').then((m) => ({ default: m.BlogPostScreen })));
const ContactScreen = React.lazy(() => import('./screens/ContactScreen').then((m) => ({ default: m.ContactScreen })));
const PrivacyPolicyScreen = React.lazy(() => import('./screens/PrivacyPolicyScreen').then((m) => ({ default: m.PrivacyPolicyScreen })));
const TermsScreen = React.lazy(() => import('./screens/TermsScreen').then((m) => ({ default: m.TermsScreen })));
const DisclaimerScreen = React.lazy(() => import('./screens/DisclaimerScreen').then((m) => ({ default: m.DisclaimerScreen })));
const RefundPolicyScreen = React.lazy(() => import('./screens/RefundPolicyScreen').then((m) => ({ default: m.RefundPolicyScreen })));
const ServiceGuidelinesScreen = React.lazy(() => import('./screens/ServiceGuidelinesScreen').then((m) => ({ default: m.ServiceGuidelinesScreen })));
const TrackScreen = React.lazy(() => import('./screens/TrackScreen').then((m) => ({ default: m.TrackScreen })));
const NotFoundScreen = React.lazy(() => import('./screens/NotFoundScreen').then((m) => ({ default: m.NotFoundScreen })));
const CheckoutScreen = React.lazy(() => import('./screens/CheckoutScreen').then((m) => ({ default: m.CheckoutScreen })));
const OrderConfirmationScreen = React.lazy(() => import('./screens/OrderConfirmationScreen').then((m) => ({ default: m.OrderConfirmationScreen })));
import { CartDrawer } from './components/cart/CartDrawer';
import { fetchPosts, fetchProducts, invalidateContentCache } from './lib/content';
import { mapSheetToProduct } from './lib/productUtils';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import type { BlogPost } from './types';

// Code-split admin bundle: loads only when navigating to /admin or #/admin
const AdminDashboard = React.lazy(() => import('./screens/AdminDashboard'));

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // Admin Route state (path /admin/* or hash #/admin/*)
  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/dashboard') || window.location.hash.startsWith('#/admin') || window.location.hash.startsWith('#/dashboard');

  useEffect(() => {
    // Requirement: Admin route must have <meta name="robots" content="noindex,nofollow">
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (isAdminRoute) {
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'robots';
        document.head.appendChild(meta);
      }
      meta.content = 'noindex,nofollow';
    } else if (meta) {
      meta.remove();
    }
  }, [isAdminRoute]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const currentScreen = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith('/services')) return 'services';
    if (p.startsWith('/assembled-desktop-quote')) return 'assembled-desktop-quote';
    if (p.startsWith('/shop/it-accessories') || p.startsWith('/shop/accessories') || p.startsWith('/accessories')) return 'shop';
    if (p.startsWith('/shop')) return 'shop';
    if (p.startsWith('/corporate-b2b')) return 'corporate-b2b';
    if (p.startsWith('/service-areas')) return 'service-areas';
    if (p.startsWith('/blog')) return 'blog';
    if (p.startsWith('/contact')) return 'contact';
    return 'home';
  }, [location.pathname]);
  const [shopCategory, setShopCategory] = useState<string>('All');
  
  // In-memory application states loaded from Google Sheets
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const refreshData = (forceRefresh = false) => {
      fetchPosts(forceRefresh).then((posts) => {
        if (posts && posts.length > 0) setBlogPosts(posts);
      }).catch((e) => console.debug('Posts fetch note:', e));

      fetchProducts(forceRefresh).then((prods) => {
        if (prods && prods.length > 0) {
          setProducts(prods.map((p, idx) => mapSheetToProduct(p, idx)));
        }
      }).catch((e) => console.debug('Products fetch note:', e));
    };

    refreshData();

    const handleUpdated = () => refreshData(true);
    if (typeof window !== 'undefined') {
      window.addEventListener('itk-content-updated', handleUpdated);
      return () => window.removeEventListener('itk-content-updated', handleUpdated);
    }
  }, []);

  // Modals & Drawers
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string>('');
  
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);

  // Tracking Modal
  const [isTrackTokenOpen, setIsTrackTokenOpen] = useState(false);
  const [trackedTokenId, setTrackedTokenId] = useState<string>('');

  // Navigation router
  const handleNavigate = (screen: string, categoryFilter?: string) => {
    if (categoryFilter) {
      setShopCategory(categoryFilter);
    } else if (screen === 'shop') {
      setShopCategory('All');
    }
    const path = screen === 'home' ? '/' : `/${screen}`;
    navigate(path);
  };

  const handleOpenBooking = (serviceName?: string) => {
    setPreselectedService(serviceName || '');
    setIsBookingOpen(true);
  };

  // Open live token tracker for customer
  const handleOpenTokenTracker = (tokenId?: string) => {
    setTrackedTokenId(tokenId || '');
    setIsTrackTokenOpen(true);
  };

  // If visiting the secret hash route #/admin, render the isolated AdminDashboard
  if (isAdminRoute) {
    return (
      <ErrorBoundary fallbackTitle="Control Hub Error">
      <React.Suspense fallback={
          <div className="min-h-screen bg-[#071324] flex items-center justify-center text-white font-sans">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              <span className="text-sm text-slate-400 font-medium tracking-wide">
                Loading Secure Owner Desk...
              </span>
            </div>
          </div>
        }
      >
        <AdminDashboard
          onBackToSite={() => {
            invalidateContentCache();
            window.location.hash = '';
            navigate('/');
          }}
        />
      </React.Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <CartProvider>
      <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
        {/* Subtle top scroll progress indicator */}
        <ScrollProgress />

        {/* Top Fixed Navigation Header */}
        <Navbar
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          onOpenBooking={() => handleOpenBooking()}
          onOpenTrackToken={() => handleOpenTokenTracker()}
        />

        {/* Main View Area with top offset for fixed navbar and bottom mobile padding */}
        <main className="flex-1 w-full max-w-full pt-28 sm:pt-44 lg:pt-[10.5rem] pb-24 lg:pb-0">
          <ErrorBoundary fallbackTitle="Section View Error">
          <Suspense
            fallback={
              <div className="min-h-[50vh] flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
              </div>
            }
          >
            <Routes>
              <Route
                path="/"
                element={
                  <HomeScreen
                    onNavigate={handleNavigate}
                    onOpenBooking={handleOpenBooking}
                    onReadArticle={(post) => setActiveArticle(post)}
                    onOpenTrackToken={() => handleOpenTokenTracker()}
                    blogPosts={blogPosts}
                  />
                }
              />

              <Route
                path="/services"
                element={<ServicesScreen onOpenBooking={handleOpenBooking} />}
              />

              <Route
                path="/services/:slug"
                element={<ServiceDetailScreen onOpenBooking={handleOpenBooking} />}
              />

              <Route
                path="/shop"
                element={<ShopPage />}
              />
              <Route
                path="/shop/:category"
                element={<CategoryPage />}
              />
              <Route
                path="/assembled-desktop-quote"
                element={<DesktopQuoteScreen />}
              />
              <Route
                path="/assembled-desktop-quote/"
                element={<DesktopQuoteScreen />}
              />
              <Route
                path="/shop/assembled-desktop"
                element={<DesktopQuoteScreen />}
              />
              <Route
                path="/custom-desktop-quote"
                element={<Navigate to="/assembled-desktop-quote" replace />}
              />
              <Route
                path="/shop/assembled-desktop-quote"
                element={<Navigate to="/assembled-desktop-quote" replace />}
              />

              {/* Complete IT Accessories E-Commerce Routes */}
              <Route
                path="/shop/it-accessories"
                element={<AccessoriesScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/shop/it-accessories/:categorySlug"
                element={<AccessoriesScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/shop/accessories"
                element={<AccessoriesScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/shop/accessories/:categorySlug"
                element={<AccessoriesScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/accessories"
                element={<Navigate to="/shop/it-accessories" replace />}
              />
              <Route
                path="/accessories/:categorySlug"
                element={<AccessoriesScreen onOpenBooking={handleOpenBooking} />}
              />

              <Route
                path="/corporate-b2b"
                element={<CorporateScreen onOpenBooking={() => handleOpenBooking('Corporate Support Consultation')} />}
              />
              <Route
                path="/corporate"
                element={<Navigate to="/corporate-b2b" replace />}
              />

              <Route
                path="/service-areas"
                element={<CoverageScreen onOpenBooking={() => handleOpenBooking('Doorstep Technician Dispatch')} />}
              />
              <Route
                path="/service-areas/:slug"
                element={<CoverageScreen onOpenBooking={() => handleOpenBooking('Doorstep Technician Dispatch')} />}
              />
              <Route
                path="/coverage"
                element={<Navigate to="/service-areas" replace />}
              />

              {/* Direct Tracking Routes */}
              <Route
                path="/track"
                element={<TrackScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/track/:tokenId"
                element={<TrackScreen onOpenBooking={handleOpenBooking} />}
              />

              {/* Dedicated Service Guidelines & Protocols */}
              <Route
                path="/service-guidelines"
                element={<ServiceGuidelinesScreen onOpenBooking={handleOpenBooking} />}
              />
              <Route
                path="/guidelines"
                element={<Navigate to="/service-guidelines" replace />}
              />

              <Route
                path="/blog"
                element={<BlogScreen onOpenBooking={() => handleOpenBooking()} />}
              />

              <Route
                path="/blog/:slug"
                element={<BlogPostScreen onOpenBooking={handleOpenBooking} />}
              />

              <Route
                path="/contact"
                element={<ContactScreen onOpenBooking={() => handleOpenBooking()} />}
              />

              {/* Canonical Privacy & Terms with redirects from legacy paths */}
              <Route
                path="/privacy"
                element={<PrivacyPolicyScreen />}
              />
              <Route
                path="/terms"
                element={<TermsScreen />}
              />
              <Route
                path="/disclaimer"
                element={<DisclaimerScreen />}
              />
              <Route
                path="/refund"
                element={<RefundPolicyScreen />}
              />
              <Route
                path="/checkout"
                element={<CheckoutScreen />}
              />
              <Route
                path="/order-confirmation"
                element={<OrderConfirmationScreen />}
              />
              <Route
                path="/order-confirmation/:orderId"
                element={<OrderConfirmationScreen />}
              />
              <Route
                path="/privacy-policy"
                element={<Navigate to="/privacy" replace />}
              />
              <Route
                path="/terms-and-conditions"
                element={<Navigate to="/terms" replace />}
              />

              {/* Catch-all route for true 404 */}
              <Route
                path="*"
                element={<NotFoundScreen />}
              />
            </Routes>
          </Suspense>
        </ErrorBoundary>
        </main>

        {/* Global Footer */}
        <Footer
          onNavigate={handleNavigate}
          onOpenBooking={() => handleOpenBooking()}
        />

        {/* Interactive Modals (Lazy-loaded with Suspense) */}
        {isBookingOpen && (
          <Suspense fallback={null}>
            <RepairBookingModal
              isOpen={isBookingOpen}
              onClose={() => setIsBookingOpen(false)}
              preselectedService={preselectedService}
              onTrackToken={(tokenId) => handleOpenTokenTracker(tokenId)}
            />
          </Suspense>
        )}

        {isTrackTokenOpen && (
          <Suspense fallback={null}>
            <TrackTokenModal
              isOpen={isTrackTokenOpen}
              onClose={() => setIsTrackTokenOpen(false)}
              initialTokenId={trackedTokenId}
            />
          </Suspense>
        )}

        {activeArticle && (
          <Suspense fallback={null}>
            <ArticleModal
              post={activeArticle}
              onClose={() => setActiveArticle(null)}
              onBookDiagnosis={() => handleOpenBooking(activeArticle?.title)}
            />
          </Suspense>
        )}

        {/* Mobile-Only Bottom Navigation Bar */}
        <MobileBottomNav
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          onOpenTrackToken={() => handleOpenTokenTracker()}
        />

        {/* Floating Action Button (WhatsApp, Phone, Offline Indicator) */}
        <MobileQuickActions
          onOpenBooking={() => handleOpenBooking()}
          onOpenTrackToken={() => handleOpenTokenTracker()}
        />

        {/* GDPR / DPDP & AdSense Compliant Cookie Consent */}
        <CookieConsent />

        {/* Slide-over Shopping Cart Drawer */}
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
