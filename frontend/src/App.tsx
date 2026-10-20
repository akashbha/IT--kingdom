/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { SonarGridDemo } from './components/ui/sonar-grid-demo';
import { RepairBookingModal } from './components/RepairBookingModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { ArticleModal } from './components/ArticleModal';
import { TrackTokenModal } from './components/TrackTokenModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileQuickActions } from './components/MobileQuickActions';
import { ScrollProgress } from './components/ui/scroll-progress';

// Code-split route screens for performance
const HomeScreen = React.lazy(() => import('./screens/HomeScreen').then((m) => ({ default: m.HomeScreen })));
const ServicesScreen = React.lazy(() => import('./screens/ServicesScreen').then((m) => ({ default: m.ServicesScreen })));
const ServiceDetailScreen = React.lazy(() => import('./screens/ServiceDetailScreen').then((m) => ({ default: m.ServiceDetailScreen })));
const ShopScreen = React.lazy(() => import('./screens/ShopScreen').then((m) => ({ default: m.ShopScreen })));
const CorporateScreen = React.lazy(() => import('./screens/CorporateScreen').then((m) => ({ default: m.CorporateScreen })));
const CoverageScreen = React.lazy(() => import('./screens/CoverageScreen').then((m) => ({ default: m.CoverageScreen })));
const BlogScreen = React.lazy(() => import('./screens/BlogScreen').then((m) => ({ default: m.BlogScreen })));
const BlogPostScreen = React.lazy(() => import('./screens/BlogPostScreen').then((m) => ({ default: m.BlogPostScreen })));
const ContactScreen = React.lazy(() => import('./screens/ContactScreen').then((m) => ({ default: m.ContactScreen })));
const PrivacyPolicyScreen = React.lazy(() => import('./screens/PrivacyPolicyScreen').then((m) => ({ default: m.PrivacyPolicyScreen })));
const TermsScreen = React.lazy(() => import('./screens/TermsScreen').then((m) => ({ default: m.TermsScreen })));
const NotFoundScreen = React.lazy(() => import('./screens/NotFoundScreen').then((m) => ({ default: m.NotFoundScreen })));
import {
  BlogPost,
  ProductItem,
  RepairBooking,
  INITIAL_BOOKINGS,
  BLOG_POSTS,
  PRODUCTS_DATA,
} from './data/mockData';
import { api } from './services/api';

// Code-split admin bundle: loads only when navigating to /admin or #/admin
const AdminDashboard = React.lazy(() => import('./screens/AdminDashboard'));

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  // Admin Route state (path /admin/* or hash #/admin/*)
  const isAdminRoute = location.pathname.startsWith('/admin') || window.location.hash.startsWith('#/admin');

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
    if (p.startsWith('/shop')) return 'shop';
    if (p.startsWith('/corporate-b2b')) return 'corporate-b2b';
    if (p.startsWith('/service-areas')) return 'service-areas';
    if (p.startsWith('/blog')) return 'blog';
    if (p.startsWith('/contact')) return 'contact';
    if (p.startsWith('/sonar-demo')) return 'sonar-demo';
    return 'home';
  }, [location.pathname]);
  const [shopCategory, setShopCategory] = useState<string>('All');
  
  // In-memory application states (no localStorage for business data)
  const [bookings, setBookings] = useState<RepairBooking[]>(INITIAL_BOOKINGS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(BLOG_POSTS);
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS_DATA);

  // Initial fetch from backend API with local cache fallback
  useEffect(() => {
    api.getBookings().then((data) => {
      if (data && data.length > 0) setBookings(data);
    });
    api.getBlogPosts().then((data) => {
      if (data && data.length > 0) setBlogPosts(data);
    });
    api.getProducts().then((data) => {
      if (data && data.length > 0) setProducts(data);
    });
  }, []);

  // Modals & Drawers
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string>('');
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  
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

  // Add new booking created by user or walk-in (already saved to database by booking flow)
  const handleAddNewBooking = (newBooking: RepairBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  // Open live token tracker for customer
  const handleOpenTokenTracker = (tokenId?: string) => {
    setTrackedTokenId(tokenId || (bookings[0]?.id ?? ''));
    setIsTrackTokenOpen(true);
  };

  // Cart operations
  const handleAddToCart = (product: ProductItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  // If visiting the secret hash route #/admin, render the isolated AdminDashboard
  if (isAdminRoute) {
    return (
      <React.Suspense
        fallback={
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
            window.location.hash = '';
            navigate('/');
          }}
        />
      </React.Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
      {/* Subtle top scroll progress indicator */}
      <ScrollProgress />

      {/* Top Fixed Navigation Header */}
      <Navbar
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackToken={() => handleOpenTokenTracker()}
      />

      {/* Main View Area with top offset for fixed navbar and bottom mobile padding */}
      <main className="flex-1 pt-[7.5rem] pb-20 md:pb-0">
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
              element={
                <ShopScreen
                  initialCategory={shopCategory}
                  products={products}
                  onAddToCart={handleAddToCart}
                  onOpenCart={() => setIsCartOpen(true)}
                />
              }
            />

            <Route
              path="/corporate-b2b"
              element={<CorporateScreen onOpenBooking={() => handleOpenBooking('Corporate AMC Consultation')} />}
            />

            <Route
              path="/service-areas"
              element={<CoverageScreen onOpenBooking={() => handleOpenBooking('Doorstep Technician Dispatch')} />}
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
              path="/privacy-policy"
              element={<Navigate to="/privacy" replace />}
            />
            <Route
              path="/terms-and-conditions"
              element={<Navigate to="/terms" replace />}
            />

            <Route
              path="/sonar-demo"
              element={
                <div className="w-full">
                  <SonarGridDemo
                    onPrimaryClick={() => handleOpenBooking('Doorstep Technician Dispatch')}
                    onSecondaryClick={() => handleNavigate('service-areas')}
                  />
                </div>
              }
            />

            {/* Catch-all route for true 404 */}
            <Route
              path="*"
              element={<NotFoundScreen />}
            />
          </Routes>
        </Suspense>
      </main>

      {/* Global Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Interactive Modals */}
      <RepairBookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        preselectedService={preselectedService}
        onBookingCreated={handleAddNewBooking}
        onTrackToken={(tokenId) => handleOpenTokenTracker(tokenId)}
      />

      <TrackTokenModal
        isOpen={isTrackTokenOpen}
        onClose={() => setIsTrackTokenOpen(false)}
        initialTokenId={trackedTokenId}
        bookings={bookings}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <ArticleModal
        post={activeArticle}
        onClose={() => setActiveArticle(null)}
        onBookDiagnosis={() => handleOpenBooking(activeArticle?.title)}
      />

      {/* Mobile-Only Bottom Navigation Bar */}
      <MobileBottomNav
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackToken={() => handleOpenTokenTracker()}
      />

      {/* Floating Action Button (WhatsApp, Phone, Offline Indicator) */}
      <MobileQuickActions
        onOpenBooking={() => handleOpenBooking()}
        onOpenTrackToken={() => handleOpenTokenTracker()}
      />

      {/* GDPR / DPDP & AdSense Compliant Cookie Consent */}
      <CookieConsent />
    </div>
  );
}
