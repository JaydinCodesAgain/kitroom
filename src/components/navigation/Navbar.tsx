import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Clubs', to: '/clubs' },
  { label: 'National Teams', to: '/national-teams' },
  { label: 'Retro', to: '/retro' },
  { label: 'New Drops', to: '/shop?filter=new' },
];

export function Navbar() {
  const {
    cartCount,
    wishlist,
    setMiniCartOpen,
    setSearchOpen,
    lastCartBounce,
    user,
  } = useStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('filter=new')) {
      return location.pathname === '/shop' && location.search.includes('filter=new');
    }
    if (to === '/shop') {
      return location.pathname === '/shop' && !location.search.includes('filter=new');
    }
    return location.pathname.startsWith(to);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#08111E]/88 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#08111E]/90 via-[#08111E]/45 to-transparent'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-3.5 sm:px-6 lg:h-18 lg:px-10"
        >
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200 transition-colors hover:border-white/25 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              to="/"
              className="group flex items-center gap-2.5 focus-visible:outline-[#E65A5A]"
              aria-label="The Kit Locker Home"
            >
              <img
                src="/images/logo.webp"
                alt="The Kit Locker crest"
                className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] sm:h-10 sm:w-10"
              />
              <div className="leading-none">
                <span className="block font-display text-xl font-black uppercase tracking-[0.12em] text-[#F0ECE1] sm:text-2xl">
                  THE KIT LOCKER
                </span>
                <span className="hidden font-mono text-[9px] uppercase tracking-[0.24em] text-[#E65A5A] sm:block">
                  Est. 2023
                </span>
              </div>
            </Link>
          </div>

          {/* Centre: Desktop Links with Smooth Animated Underline */}
          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    active ? 'text-[#F0ECE1]' : 'text-zinc-400 hover:text-[#F0ECE1]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="kitlocker-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-3.5 -bottom-[1px] h-[2px] bg-[#E65A5A]"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Search, Wishlist, Account, Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search jerseys, clubs, players, countries"
              className="flex h-10 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
            >
              <Search className="h-4 w-4" />
              <span className="hidden font-mono text-[11px] uppercase tracking-wider text-zinc-500 xl:inline">
                Search
              </span>
              <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 xl:inline">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <Heart className="h-4 w-4" />
              {wishlist.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E65A5A]" />
              )}
            </Link>

            <Link
              to="/account"
              aria-label={user ? `MY KIT LOCKER (${user.firstName})` : 'Sign in to MY KIT LOCKER'}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              <User className="h-4 w-4" />
              {user && (
                <span className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-[#E65A5A]" />
              )}
            </Link>

            <motion.button
              key={lastCartBounce}
              initial={lastCartBounce ? { scale: 1.18 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="relative flex h-10 items-center gap-2 rounded-lg border border-white/12 bg-white/[0.06] px-3 text-[#F0ECE1] transition-colors hover:border-[#E65A5A]/60 hover:bg-[#E65A5A] hover:text-[#08111E]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="font-mono text-xs font-semibold">{cartCount}</span>
            </motion.button>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Height Slide Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[86%] max-w-sm flex-col justify-between border-r border-white/10 bg-[#0C1829] p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <img
                      src="/images/logo.webp"
                      alt="The Kit Locker crest"
                      className="h-9 w-9 object-contain"
                    />
                    <div className="flex flex-col leading-none">
                      <span className="font-display text-xl font-black uppercase tracking-[0.12em] text-[#F0ECE1]">
                        The Kit Locker
                      </span>
                      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#E65A5A]">
                        Est. 2023
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * idx }}
                    >
                      <Link
                        to={item.to}
                        className={`flex items-center justify-between rounded-lg px-3 py-3.5 font-display text-3xl font-bold uppercase tracking-wide transition-colors ${
                          isActive(item.to)
                            ? 'bg-white/[0.06] text-[#E65A5A]'
                            : 'text-[#F0ECE1] hover:bg-white/[0.04]'
                        }`}
                      >
                        {item.label}
                        <span className="font-mono text-xs text-zinc-600">0{idx + 1}</span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/account"
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] py-3 text-xs font-semibold uppercase tracking-wider text-zinc-200"
                  >
                    <User className="h-4 w-4" />
                    MY KIT LOCKER
                  </Link>
                  <Link
                    to="/wishlist"
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] py-3 text-xs font-semibold uppercase tracking-wider text-zinc-200"
                  >
                    <Heart className="h-4 w-4" />
                    Wishlist ({wishlist.length})
                  </Link>
                </div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                  Wear the Game. · Johannesburg & Cape Town
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
