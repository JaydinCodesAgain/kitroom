import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/navigation/Navbar';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { Footer } from './components/navigation/Footer';
import { MiniCartDrawer } from './components/cart/MiniCartDrawer';
import { SearchOverlay } from './components/search/SearchOverlay';
import { SizeGuideModal } from './components/product/SizeGuideModal';

// Code-split routes for optimal Core Web Vitals
const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const ClubsPage = lazy(() => import('./pages/ClubsPage'));
const ClubDetailPage = lazy(() => import('./pages/ClubDetailPage'));
const NationalTeamsPage = lazy(() => import('./pages/NationalTeamsPage'));
const RetroVaultPage = lazy(() => import('./pages/RetroVaultPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function ToastBanner() {
  const { toast } = useStore();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 border border-white/15 bg-[#0A0C10]/95 px-5 py-2.5 shadow-2xl backdrop-blur-xl lg:bottom-6"
          role="status"
          aria-live="polite"
        >
          <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#F4F5F2]">
            <span
              className={`h-2 w-2 rounded-full ${
                toast.accent === 'lime' ? 'bg-[#C8FF00]' : 'bg-zinc-400'
              }`}
            />
            {toast.message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function RouteFallback() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#08090B] pt-24">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#C8FF00]" />
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-zinc-500">
          Entering KIT LOCKER
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="kitlocker-grain flex min-h-screen flex-col bg-[#08090B] pb-16 text-[#F4F5F2] lg:pb-0">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/clubs" element={<ClubsPage />} />
                  <Route path="/clubs/:slug" element={<ClubDetailPage />} />
                  <Route path="/national-teams" element={<NationalTeamsPage />} />
                  <Route path="/retro" element={<RetroVaultPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <MobileBottomNav />
            <MiniCartDrawer />
            <SearchOverlay />
            <SizeGuideModal />
            <ToastBanner />
          </div>
        </BrowserRouter>
      </StoreProvider>
    </MotionConfig>
  );
}
