/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeScreen } from './screens/HomeScreen';
import { ServicesScreen } from './screens/ServicesScreen';
import { ServiceDetailScreen } from './screens/ServiceDetailScreen';
import { ShopScreen } from './screens/ShopScreen';
import { CorporateScreen } from './screens/CorporateScreen';
import { CoverageScreen } from './screens/CoverageScreen';
import { BlogScreen } from './screens/BlogScreen';
import { BlogPostScreen } from './screens/BlogPostScreen';
import { ContactScreen } from './screens/ContactScreen';
import { PrivacyPolicyScreen } from './screens/PrivacyPolicyScreen';
import { TermsScreen } from './screens/TermsScreen';
import { CookieConsent } from './components/CookieConsent';
import { SonarGridDemo } from './components/ui/sonar-grid-demo';
import { RepairBookingModal } from './components/RepairBookingModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { ArticleModal } from './components/ArticleModal';
import { TrackTokenModal } from './components/TrackTokenModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileQuickActions } from './components/MobileQuickActions';
import { ScrollProgress } from './components/ui/scroll-progress';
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

  // Admin Route state (hash #/admin or path /admin)
  const isAdminRoute = location.pathname === '/admin' || window.location.hash === '#/admin';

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

  // Add new booking created by user or walk-in
  const handleAddNewBooking = (newBooking: RepairBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    api.createBooking(newBooking).catch((e) => console.warn('Could not sync booking to API:', e));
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

          <Route
            path="/privacy-policy"
            element={<PrivacyPolicyScreen />}
          />

          <Route
            path="/terms-and-conditions"
            element={<TermsScreen />}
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

          {/* Fallback route */}
          <Route
            path="*"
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
        </Routes>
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
