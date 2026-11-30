import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Address,
  CartItem,
  JerseySize,
  KitVersion,
  Order,
  Personalisation,
  Product,
  WishlistItem,
} from '../types/models';
import { getProductById } from '../data/products';
import { authService, AuthUser } from '../services/authService';
import { FREE_SHIPPING_THRESHOLD, PERSONALISATION_FEE, PROMO_CODES } from '../utils/format';

const CART_STORAGE_KEY = 'kitlocker_cart_v1';
const WISHLIST_STORAGE_KEY = 'kitlocker_wishlist_v1';
const ORDERS_STORAGE_KEY = 'kitlocker_orders_v1';
const RECENT_SEARCHES_KEY = 'kitlocker_recent_searches_v1';

const SEEDED_ORDERS: Order[] = [
  {
    orderNumber: 'KL-26-4918',
    createdAt: '2026-10-18T14:22:00.000Z',
    status: 'Delivered',
    estimatedDelivery: 'Delivered 21 Oct 2026',
    customer: {
      email: 'jordan@kitlocker.co.za',
      firstName: 'Jordan',
      surname: 'Morrison',
      phone: '+27 82 555 0194',
      isGuest: false,
    },
    address: {
      id: 'addr_default_1',
      label: 'Home — Johannesburg',
      streetAddress: '42 Tyrwhitt Avenue',
      suburb: 'Rosebank',
      city: 'Johannesburg',
      province: 'Gauteng',
      postalCode: '2196',
      country: 'South Africa',
    },
    deliveryMethod: {
      id: 'express',
      name: 'Express Delivery',
      eta: '1–2 business days',
      description: 'Priority overnight courier to major SA metros.',
      cost: 175,
    },
    paymentMethod: 'payfast',
    paymentProviderReference: 'PAYFAST-KL-26-4918-88A1',
    items: [
      {
        productId: 'rsa-home-26',
        productName: 'South Africa Home Jersey',
        club: 'South Africa',
        size: 'L',
        version: 'Player Version',
        quantity: 1,
        unitPrice: 1999,
        personalisation: {
          enabled: true,
          playerName: 'MORRISON',
          number: '10',
          fee: PERSONALISATION_FEE,
        },
      },
    ],
    subtotal: 1999,
    deliveryCost: 175,
    discount: 0,
    total: 2174,
  },
  {
    orderNumber: 'KL-26-7304',
    createdAt: '2026-11-24T09:15:00.000Z',
    status: 'Out for Delivery',
    estimatedDelivery: 'Expected Today by 17:00',
    customer: {
      email: 'jordan@kitlocker.co.za',
      firstName: 'Jordan',
      surname: 'Morrison',
      phone: '+27 82 555 0194',
      isGuest: false,
    },
    address: {
      id: 'addr_default_1',
      label: 'Home — Johannesburg',
      streetAddress: '42 Tyrwhitt Avenue',
      suburb: 'Rosebank',
      city: 'Johannesburg',
      province: 'Gauteng',
      postalCode: '2196',
      country: 'South Africa',
    },
    deliveryMethod: {
      id: 'standard',
      name: 'Standard Delivery',
      eta: '2–5 business days',
      description: 'Tracked nationwide courier delivery across South Africa.',
      cost: 0,
    },
    paymentMethod: 'card',
    paymentProviderReference: 'PEACHPAYMENTS-KL-26-7304-9C4E',
    items: [
      {
        productId: 'retro-acm-89',
        productName: 'AC Milan 1989 Retro San Siro Shirt',
        club: 'AC Milan',
        size: 'L',
        version: 'Fan Version',
        quantity: 1,
        unitPrice: 1649,
      },
      {
        productId: 'rm-home-26',
        productName: 'Real Madrid Home Jersey',
        club: 'Real Madrid',
        size: 'L',
        version: 'Fan Version',
        quantity: 1,
        unitPrice: 1499,
      },
    ],
    subtotal: 3148,
    deliveryCost: 0,
    discount: 315,
    promoCode: 'KITLOCKER10',
    total: 2833,
  },
];

interface AddToCartInput {
  product: Product;
  size: JerseySize;
  version?: KitVersion;
  quantity?: number;
  personalisation?: Personalisation;
  openDrawer?: boolean;
}

interface ToastMessage {
  id: number;
  message: string;
  accent?: 'lime' | 'neutral';
}

interface StoreContextValue {
  // Cart
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  freeShippingRemaining: number;
  appliedPromo: string | null;
  promoDiscount: number;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  addToCart: (input: AddToCartInput) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  isMiniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  lastCartBounce: number;

  // Wishlist
  wishlist: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;

  // Search
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  // Size Guide Modal
  isSizeGuideOpen: boolean;
  setSizeGuideOpen: (open: boolean) => void;

  // Auth & Orders
  user: AuthUser | null;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  register: (input: {
    email: string;
    firstName: string;
    surname: string;
    phone: string;
    password: string;
  }) => Promise<AuthUser>;
  signOut: () => void;
  updateUserProfile: (patch: Partial<AuthUser>) => void;
  addSavedAddress: (addr: Address) => void;
  orders: Order[];
  recordOrder: (order: Order) => void;

  // Toast
  toast: ToastMessage | null;
  showToast: (message: string, accent?: 'lime' | 'neutral') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function makeCartKey(
  productId: string,
  size: JerseySize,
  version: KitVersion,
  p?: Personalisation
): string {
  const pTag =
    p && p.enabled && (p.playerName.trim() || p.number.trim())
      ? `${p.playerName.trim().toUpperCase()}#${p.number.trim()}`
      : 'plain';
  return `${productId}__${size}__${version}__${pTag}`;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() =>
    readStorage(WISHLIST_STORAGE_KEY, [{ productId: 'rsa-home-26', addedAt: new Date().toISOString() }])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(ORDERS_STORAGE_KEY, SEEDED_ORDERS)
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readStorage(RECENT_SEARCHES_KEY, ['Real Madrid', 'South Africa', 'retro Milan'])
  );
  const [user, setUser] = useState<AuthUser | null>(() => authService.getSession());
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [isMiniCartOpen, setMiniCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isSizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lastCartBounce, setLastCartBounce] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore quota */
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      /* ignore */
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      /* ignore */
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recentSearches));
    } catch {
      /* ignore */
    }
  }, [recentSearches]);

  // Global Cmd/Ctrl+K shortcut for smart search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((message: string, accent: 'lime' | 'neutral' = 'lime') => {
    const id = Date.now();
    setToast({ id, message, accent });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    ({ product, size, version = 'Fan Version', quantity = 1, personalisation, openDrawer = true }: AddToCartInput) => {
      const hasCustom =
        Boolean(personalisation?.enabled) &&
        Boolean(personalisation?.playerName.trim() || personalisation?.number.trim());

      const cleanPersonalisation: Personalisation | undefined = hasCustom
        ? {
            enabled: true,
            playerName: personalisation!.playerName.trim().toUpperCase().slice(0, 14),
            number: personalisation!.number.trim().slice(0, 2),
            fee: PERSONALISATION_FEE,
          }
        : undefined;

      const unitPrice =
        product.price +
        (version === 'Player Version' ? product.playerVersionDelta : 0) +
        (cleanPersonalisation ? PERSONALISATION_FEE : 0);

      const key = makeCartKey(product.id, size, version, cleanPersonalisation);

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            quantity,
            size,
            version,
            unitPrice,
            personalisation: cleanPersonalisation,
          },
        ];
      });

      setLastCartBounce(Date.now());
      if (openDrawer) {
        setMiniCartOpen(true);
      } else {
        showToast(`Added ${product.name} (${size}) to bag`);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((item) => item.key !== key);
      return prev.map((item) => (item.key === key ? { ...item, quantity } : item));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const promoDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    const rule = PROMO_CODES[appliedPromo];
    if (!rule) return 0;
    if (rule.type === 'percent') return Math.round((subtotal * rule.value) / 100);
    if (rule.type === 'fixed') return Math.min(subtotal, rule.value);
    return 0;
  }, [appliedPromo, subtotal]);

  const applyPromoCode = useCallback((rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Enter a promo code first.' };
    const rule = PROMO_CODES[code];
    if (!rule) {
      return {
        ok: false,
        message: 'Code not recognised. Try KITLOCKER10, WELCOME150, or FREESHIP.',
      };
    }
    setAppliedPromo(code);
    return { ok: true, message: `${rule.label} applied.` };
  }, []);

  const removePromoCode = useCallback(() => setAppliedPromo(null), []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const prod = getProductById(productId);
      setWishlist((prev) => {
        const exists = prev.some((w) => w.productId === productId);
        if (exists) {
          if (prod) showToast(`Removed ${prod.name} from wishlist`, 'neutral');
          return prev.filter((w) => w.productId !== productId);
        }
        if (prod) showToast(`Saved ${prod.name} to wishlist`, 'lime');
        return [{ productId, addedAt: new Date().toISOString() }, ...prev];
      });
    },
    [showToast]
  );

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((t) => t.toLowerCase() !== clean.toLowerCase());
      return [clean, ...filtered].slice(0, 6);
    });
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await authService.signIn(email, password);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(
    async (input: {
      email: string;
      firstName: string;
      surname: string;
      phone: string;
      password: string;
    }) => {
      const u = await authService.register(input);
      setUser(u);
      return u;
    },
    []
  );

  const signOut = useCallback(() => {
    authService.signOut();
    setUser(null);
    showToast('Signed out of MY KIT LOCKER', 'neutral');
  }, [showToast]);

  const updateUserProfile = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...patch };
      authService.saveUser(updated);
      return updated;
    });
  }, []);

  const addSavedAddress = useCallback((addr: Address) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = {
        ...prev,
        savedAddresses: [addr, ...prev.savedAddresses.filter((a) => a.id !== addr.id)],
      };
      authService.saveUser(updated);
      return updated;
    });
  }, []);

  const recordOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      subtotal,
      freeShippingRemaining,
      appliedPromo,
      promoDiscount,
      applyPromoCode,
      removePromoCode,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isMiniCartOpen,
      setMiniCartOpen,
      lastCartBounce,
      wishlist,
      isWishlisted,
      toggleWishlist,
      isSearchOpen,
      setSearchOpen,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      isSizeGuideOpen,
      setSizeGuideOpen,
      user,
      signIn,
      register,
      signOut,
      updateUserProfile,
      addSavedAddress,
      orders,
      recordOrder,
      toast,
      showToast,
    }),
    [
      cart,
      cartCount,
      subtotal,
      freeShippingRemaining,
      appliedPromo,
      promoDiscount,
      applyPromoCode,
      removePromoCode,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isMiniCartOpen,
      lastCartBounce,
      wishlist,
      isWishlisted,
      toggleWishlist,
      isSearchOpen,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      isSizeGuideOpen,
      user,
      signIn,
      register,
      signOut,
      updateUserProfile,
      addSavedAddress,
      orders,
      recordOrder,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
