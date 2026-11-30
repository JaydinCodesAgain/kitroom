import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Shield, ShoppingBag, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

/**
 * Thumb-friendly native-app style mobile bottom navigation bar.
 * Automatically hides on Product Detail & Checkout routes where sticky
 * purchase CTAs occupy the bottom edge.
 */
export function MobileBottomNav() {
  const location = useLocation();
  const { cartCount, setMiniCartOpen, setSearchOpen } = useStore();

  const hidden =
    location.pathname.startsWith('/product/') || location.pathname.startsWith('/checkout');
  if (hidden) return null;

  const isHome = location.pathname === '/';
  const isShop = location.pathname.startsWith('/shop');
  const isClubs = location.pathname.startsWith('/clubs');

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#08090B]/95 backdrop-blur-xl lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid h-16 grid-cols-5 items-center">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
            isHome ? 'text-[#C8FF00]' : 'text-zinc-400'
          }`}
        >
          <Home className="h-5 w-5" />
          Home
        </Link>

        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
            isShop ? 'text-[#C8FF00]' : 'text-zinc-400'
          }`}
        >
          <Store className="h-5 w-5" />
          Shop
        </Link>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-1 py-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 transition-colors active:text-[#C8FF00]"
        >
          <Search className="h-5 w-5" />
          Search
        </button>

        <Link
          to="/clubs"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
            isClubs ? 'text-[#C8FF00]' : 'text-zinc-400'
          }`}
        >
          <Shield className="h-5 w-5" />
          Clubs
        </Link>

        <button
          type="button"
          onClick={() => setMiniCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300 transition-colors active:text-[#C8FF00]"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C8FF00] px-1 font-mono text-[9px] font-bold text-[#08090B]">
                {cartCount}
              </span>
            )}
          </span>
          Bag
        </button>
      </div>
    </nav>
  );
}
