/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeScreen } from './screens/HomeScreen';
import { ServicesScreen } from './screens/ServicesScreen';
import { ShopScreen } from './screens/ShopScreen';
import { CorporateScreen } from './screens/CorporateScreen';
import { CoverageScreen } from './screens/CoverageScreen';
import { BlogScreen } from './screens/BlogScreen';
import { ContactScreen } from './screens/ContactScreen';
import { SonarGridDemo } from './components/ui/sonar-grid-demo';
import { RepairBookingModal } from './components/RepairBookingModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { ArticleModal } from './components/ArticleModal';
import { OwnerPortalModal } from './components/OwnerPortalModal';
import { TrackTokenModal } from './components/TrackTokenModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileQuickActions } from './components/MobileQuickActions';
import {
  BlogPost,
  ProductItem,
  RepairBooking,
  RepairStatus,
  INITIAL_BOOKINGS,
  BLOG_POSTS,
  PRODUCTS_DATA,
} from './data/mockData';
import { api } from './services/api';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<string>('home');
  const [shopCategory, setShopCategory] = useState<string>('All');
  
  // Bookings state initialized from INITIAL_BOOKINGS or localStorage
  const [bookings, setBookings] = useState<RepairBooking[]>(() => {
    try {
      const saved = localStorage.getItem('itk_bookings');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Could not load saved bookings', e);
    }
    return INITIAL_BOOKINGS;
  });

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('itk_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error('Could not persist bookings', e);
    }
  }, [bookings]);

  // Dynamic Blog Posts state with localStorage persistence
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    try {
      const saved = localStorage.getItem('itk_blog_posts');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Could not load saved blog posts', e);
    }
    return BLOG_POSTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('itk_blog_posts', JSON.stringify(blogPosts));
    } catch (e) {
      console.error('Could not persist blog posts', e);
    }
  }, [blogPosts]);

  // Dynamic Products state with localStorage persistence
  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const saved = localStorage.getItem('itk_products_data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Could not load saved products', e);
    }
    return PRODUCTS_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem('itk_products_data', JSON.stringify(products));
    } catch (e) {
      console.error('Could not persist products', e);
    }
  }, [products]);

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

  // Owner & Tracking Modals
  const [isOwnerPortalOpen, setIsOwnerPortalOpen] = useState(false);
  const [isTrackTokenOpen, setIsTrackTokenOpen] = useState(false);
  const [trackedTokenId, setTrackedTokenId] = useState<string>('');

  // Navigation router
  const handleNavigate = (screen: string, categoryFilter?: string) => {
    setCurrentScreen(screen);
    if (categoryFilter) {
      setShopCategory(categoryFilter);
    } else if (screen === 'shop') {
      setShopCategory('All');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Update existing booking status & bench notes
  const handleUpdateBookingStatus = (
    id: string,
    newStatus: RepairStatus,
    statusStep: 1 | 2 | 3 | 4 | 5,
    notes?: string,
    tech?: string,
    cost?: string
  ) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return {
            ...b,
            status: newStatus,
            statusStep,
            diagnosticNotes: notes !== undefined ? notes : b.diagnosticNotes,
            assignedTechnician: tech !== undefined ? tech : b.assignedTechnician,
            estimatedCost: cost !== undefined ? cost : b.estimatedCost,
          };
        }
        return b;
      })
    );
    api.updateBooking(id, {
      status: newStatus,
      statusStep,
      diagnosticNotes: notes,
      assignedTechnician: tech,
      estimatedCost: cost,
    }).catch((e) => console.warn('Could not sync booking update to API:', e));
  };

  // Open live token tracker for customer / owner
  const handleOpenTokenTracker = (tokenId?: string) => {
    setTrackedTokenId(tokenId || (bookings[0]?.id ?? ''));
    setIsTrackTokenOpen(true);
  };

  // Delete booking handler
  const handleDeleteBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    api.deleteBooking(id).catch((e) => console.warn('Could not sync booking deletion to API:', e));
  };

  // Blog operations
  const handleAddBlogPost = (newPost: BlogPost) => {
    setBlogPosts((prev) => [newPost, ...prev]);
    api.createBlogPost(newPost).catch((e) => console.warn('Could not sync blog post creation to API:', e));
  };

  const handleUpdateBlogPost = (updatedPost: BlogPost) => {
    setBlogPosts((prev) =>
      prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
    );
    api.updateBlogPost(updatedPost).catch((e) => console.warn('Could not sync blog post update to API:', e));
  };

  const handleDeleteBlogPost = (postId: string) => {
    setBlogPosts((prev) => prev.filter((p) => p.id !== postId));
    api.deleteBlogPost(postId).catch((e) => console.warn('Could not sync blog post deletion to API:', e));
  };

  // Hardware product operations
  const handleAddProduct = (newProduct: ProductItem) => {
    setProducts((prev) => [newProduct, ...prev]);
    api.createProduct(newProduct).catch((e) => console.warn('Could not sync product creation to API:', e));
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    api.deleteProduct(productId).catch((e) => console.warn('Could not sync product deletion to API:', e));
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
      {/* Top Fixed Navigation Header */}
      <Navbar
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOwnerPortal={() => setIsOwnerPortalOpen(true)}
        onOpenTrackToken={() => handleOpenTokenTracker()}
        activeBookingsCount={bookings.length}
      />

      {/* Main View Area with top offset for fixed navbar and bottom mobile padding */}
      <main className="flex-1 pt-[7.5rem] pb-20 md:pb-0">
        {currentScreen === 'home' && (
          <HomeScreen
            onNavigate={handleNavigate}
            onOpenBooking={handleOpenBooking}
            onReadArticle={(post) => setActiveArticle(post)}
            onOpenTrackToken={() => handleOpenTokenTracker()}
            onOpenOwnerPortal={() => setIsOwnerPortalOpen(true)}
            blogPosts={blogPosts}
          />
        )}

        {currentScreen === 'services' && (
          <ServicesScreen onOpenBooking={handleOpenBooking} />
        )}

        {currentScreen === 'shop' && (
          <ShopScreen
            initialCategory={shopCategory}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setIsCartOpen(true)}
            products={products}
          />
        )}

        {currentScreen === 'corporate-b2b' && (
          <CorporateScreen onOpenBooking={() => handleOpenBooking('Corporate AMC Consultation')} />
        )}

        {currentScreen === 'service-areas' && (
          <CoverageScreen onOpenBooking={() => handleOpenBooking('Doorstep Technician Dispatch')} />
        )}

        {currentScreen === 'blog' && (
          <BlogScreen
            onReadArticle={(post) => setActiveArticle(post)}
            onOpenBooking={() => handleOpenBooking()}
            blogPosts={blogPosts}
          />
        )}

        {currentScreen === 'contact' && (
          <ContactScreen onOpenBooking={() => handleOpenBooking()} />
        )}

        {currentScreen === 'sonar-demo' && (
          <div className="w-full">
            <SonarGridDemo
              onPrimaryClick={() => handleOpenBooking('Doorstep Technician Dispatch')}
              onSecondaryClick={() => handleNavigate('service-areas')}
            />
          </div>
        )}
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
        onOpenOwnerPortal={() => setIsOwnerPortalOpen(true)}
        onTrackToken={(tokenId) => handleOpenTokenTracker(tokenId)}
      />

      <OwnerPortalModal
        isOpen={isOwnerPortalOpen}
        onClose={() => setIsOwnerPortalOpen(false)}
        bookings={bookings}
        onUpdateBookingStatus={handleUpdateBookingStatus}
        onDeleteBooking={handleDeleteBooking}
        onViewTokenTracker={(tokenId) => handleOpenTokenTracker(tokenId)}
        onAddNewBooking={handleAddNewBooking}
        blogPosts={blogPosts}
        onAddBlogPost={handleAddBlogPost}
        onUpdateBlogPost={handleUpdateBlogPost}
        onDeleteBlogPost={handleDeleteBlogPost}
        products={products}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
      />

      <TrackTokenModal
        isOpen={isTrackTokenOpen}
        onClose={() => setIsTrackTokenOpen(false)}
        initialTokenId={trackedTokenId}
        bookings={bookings}
        onOpenOwnerPortal={() => {
          setIsTrackTokenOpen(false);
          setIsOwnerPortalOpen(true);
        }}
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
        onOpenOwnerPortal={() => setIsOwnerPortalOpen(true)}
        activeBookingsCount={bookings.length}
      />

      {/* Floating Action Button (WhatsApp, Phone, Offline Indicator) */}
      <MobileQuickActions
        onOpenBooking={() => handleOpenBooking()}
        onOpenTrackToken={() => handleOpenTokenTracker()}
      />
    </div>
  );
}
