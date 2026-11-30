import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getProductById } from '../../data/products';
import { formatZAR, FREE_SHIPPING_THRESHOLD } from '../../utils/format';
import { JerseyArtwork } from '../product/JerseyArtwork';

export function MiniCartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    freeShippingRemaining,
    isMiniCartOpen,
    setMiniCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const estimatedShipping = subtotal === 0 ? 0 : freeShippingRemaining === 0 ? 0 : 95;

  return (
    <AnimatePresence>
      {isMiniCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          onClick={() => setMiniCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0C1829]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5 text-[#E65A5A]" />
                <h2 className="font-display text-2xl font-black uppercase tracking-wider text-[#F0ECE1]">
                  YOUR KIT BAG
                </h2>
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs text-zinc-200">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-white/[0.08] bg-white/[0.02] px-6 py-3.5">
              <div className="flex items-center gap-2 text-xs text-zinc-200">
                <Truck className="h-4 w-4 shrink-0 text-[#E65A5A]" />
                {freeShippingRemaining > 0 ? (
                  <span>
                    You’re{' '}
                    <strong className="font-mono text-[#E65A5A]">
                      {formatZAR(freeShippingRemaining)}
                    </strong>{' '}
                    away from free shipping.
                  </span>
                ) : (
                  <span className="text-[#E65A5A]">
                    You’ve unlocked complimentary South African courier delivery.
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${shippingProgress}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-[#E65A5A]"
                />
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-5 font-display text-2xl font-bold uppercase text-[#F0ECE1]">
                    Your kit bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-zinc-400">
                    Explore this season’s newest club drops, national strips, or iconic retro shirts.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setMiniCartOpen(false)}
                    className="mt-6 rounded-lg bg-[#E65A5A] px-6 py-3 font-display text-base font-extrabold uppercase tracking-wider text-[#08111E]"
                  >
                    Explore the Catalogue
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={item.key}
                        className="flex gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                      >
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setMiniCartOpen(false)}
                          className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg bg-[#14243B] p-2"
                        >
                          <JerseyArtwork
                            design={product.design}
                            imageUrl={product.imageUrl}
                            view={item.personalisation ? 'back' : 'front'}
                            personalisation={item.personalisation}
                            className="h-full w-auto"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${product.id}`}
                                onClick={() => setMiniCartOpen(false)}
                                className="truncate font-display text-lg font-bold uppercase tracking-wide text-[#F0ECE1] hover:text-[#E65A5A]"
                              >
                                {product.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                aria-label={`Remove ${product.name}`}
                                className="text-zinc-500 transition-colors hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                              Size {item.size} · {item.version}
                            </p>
                            {item.personalisation?.enabled && (
                              <p className="mt-1 inline-block rounded bg-[#E65A5A]/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#E65A5A]">
                                Print: {item.personalisation.playerName || '—'}{' '}
                                {item.personalisation.number ? `#${item.personalisation.number}` : ''}
                              </p>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center rounded-lg border border-white/10 bg-[#08111E]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:text-white"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:text-white"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-semibold text-[#F0ECE1]">
                              {formatZAR(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Totals + Actions */}
            {cart.length > 0 && (
              <div className="border-t border-white/10 bg-[#08111E] px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono font-semibold text-[#F0ECE1]">
                      {formatZAR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Estimated Delivery</span>
                    <span className="font-mono text-zinc-200">
                      {estimatedShipping === 0 ? 'FREE' : formatZAR(estimatedShipping)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setMiniCartOpen(false)}
                    className="flex h-12 items-center justify-center rounded-lg border border-white/15 font-display text-base font-bold uppercase tracking-wider text-[#F0ECE1] transition-colors hover:border-white/40"
                  >
                    VIEW BAG
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setMiniCartOpen(false)}
                    className="flex h-12 items-center justify-center rounded-lg bg-[#E65A5A] font-display text-base font-extrabold uppercase tracking-wider text-[#08111E] transition-colors hover:bg-[#F06E6E]"
                  >
                    CHECKOUT
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
