import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ACCESSORY_PRODUCTS, getProductById } from '../data/products';
import { formatZAR, FREE_SHIPPING_THRESHOLD } from '../utils/format';
import { JerseyArtwork } from '../components/product/JerseyArtwork';

export default function CartPage() {
  const {
    cart,
    subtotal,
    freeShippingRemaining,
    appliedPromo,
    promoDiscount,
    applyPromoCode,
    removePromoCode,
    updateQuantity,
    removeFromCart,
    addToCart,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const deliveryCost =
    cart.length === 0 || freeShippingRemaining === 0 || appliedPromo === 'FREESHIP' ? 0 : 95;
  const total = Math.max(0, subtotal - promoDiscount + deliveryCost);

  const handlePromo = (e: FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            Matchday Selection
          </p>
          <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1] sm:text-7xl">
            YOUR KIT BAG
          </h1>
        </header>

        {cart.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-white/[0.08] bg-[#0E1B2E] p-14 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-zinc-600" />
            <h2 className="mt-4 font-display text-4xl font-bold uppercase text-[#F0ECE1]">
              Your Kit Bag is Empty
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Start with our 2026/27 club drops, South African national strips, or The Vault.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex h-13 items-center gap-2 rounded-xl bg-[#E65A5A] px-8 font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
            >
              CONTINUE SHOPPING <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-6 lg:col-span-8">
              {/* Shipping Banner */}
              <div className="rounded-xl border border-white/10 bg-[#0F1D31] px-5 py-4">
                <div className="flex items-center gap-2.5 text-sm">
                  <Truck className="h-4 w-4 text-[#E65A5A]" />
                  {freeShippingRemaining > 0 ? (
                    <span className="text-zinc-200">
                      You’re{' '}
                      <strong className="font-mono text-[#E65A5A]">
                        {formatZAR(freeShippingRemaining)}
                      </strong>{' '}
                      away from free shipping.
                    </span>
                  ) : (
                    <span className="text-[#E65A5A]">
                      Free South African tracked delivery unlocked.
                    </span>
                  )}
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#E65A5A] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Items */}
              <div className="space-y-4">
                {cart.map((item) => {
                  const product = getProductById(item.productId);
                  if (!product) return null;
                  return (
                    <div
                      key={item.key}
                      className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-5 sm:flex-row sm:items-center"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className="flex h-32 w-28 shrink-0 items-center justify-center rounded-xl bg-[#15263F] p-3"
                      >
                        <JerseyArtwork
                          design={product.design}
                          imageUrl={product.imageUrl}
                          view={item.personalisation ? 'back' : 'front'}
                          personalisation={item.personalisation}
                          className="h-full w-auto"
                        />
                      </Link>

                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                              {product.club} · {product.season}
                            </p>
                            <Link
                              to={`/product/${product.id}`}
                              className="mt-0.5 block font-display text-2xl font-black uppercase text-[#F0ECE1] hover:text-[#E65A5A]"
                            >
                              {product.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${product.name}`}
                            className="text-zinc-500 transition-colors hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400">
                          <span className="rounded bg-white/[0.06] px-2.5 py-0.5 text-zinc-200">
                            Size {item.size}
                          </span>
                          <span>{item.version}</span>
                          {item.personalisation?.enabled && (
                            <span className="rounded bg-[#E65A5A]/15 px-2.5 py-0.5 text-[#E65A5A]">
                              Custom: {item.personalisation.playerName} #{item.personalisation.number}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-white/12 bg-[#08111E]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="flex h-9 w-9 items-center justify-center text-zinc-300 hover:text-white"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-9 text-center font-mono text-sm text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="flex h-9 w-9 items-center justify-center text-zinc-300 hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="font-mono text-lg font-bold text-[#F0ECE1]">
                            {formatZAR(item.unitPrice * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Complementary Kit Care Add-Ons */}
              <div className="pt-4">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                  Kit Care Essentials
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {ACCESSORY_PRODUCTS.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#0D192B] p-4"
                    >
                      <div>
                        <p className="font-display text-lg font-bold uppercase text-[#F0ECE1]">
                          {acc.name}
                        </p>
                        <p className="font-mono text-xs text-zinc-400">{formatZAR(acc.price)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            product: acc,
                            size: 'M',
                            version: 'Fan Version',
                            openDrawer: false,
                          })
                        }
                        className="shrink-0 rounded-lg border border-white/15 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#E65A5A] hover:text-[#E65A5A]"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#0E1B2E] p-6">
                <h2 className="font-display text-3xl font-black uppercase text-[#F0ECE1]">
                  ORDER SUMMARY
                </h2>

                {/* Promo Code */}
                <form onSubmit={handlePromo} className="mt-5">
                  <label
                    htmlFor="promo-code"
                    className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Promo Code
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="promo-code"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try KITLOCKER10"
                      className="h-11 flex-1 rounded-lg border border-white/12 bg-[#08111E] px-3 font-mono text-xs uppercase text-white placeholder:text-zinc-600 focus:border-[#E65A5A] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-white/15 bg-white/[0.06] px-4 font-mono text-xs uppercase text-white hover:border-[#E65A5A] hover:text-[#E65A5A]"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedPromo && (
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-[#E65A5A]/10 px-3 py-1.5 font-mono text-xs text-[#E65A5A]">
                      <span>Code {appliedPromo} active</span>
                      <button
                        type="button"
                        onClick={removePromoCode}
                        aria-label="Remove promo code"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  {promoFeedback && (
                    <p
                      className={`mt-1.5 text-xs ${
                        promoFeedback.ok ? 'text-[#E65A5A]' : 'text-red-400'
                      }`}
                    >
                      {promoFeedback.message}
                    </p>
                  )}
                </form>

                {/* Totals */}
                <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                  <div className="flex justify-between text-zinc-400">
                    <dt>Subtotal</dt>
                    <dd className="font-mono text-[#F0ECE1]">{formatZAR(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <dt>Delivery</dt>
                    <dd className="font-mono text-[#F0ECE1]">
                      {deliveryCost === 0 ? 'FREE' : formatZAR(deliveryCost)}
                    </dd>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-[#E65A5A]">
                      <dt>Discount ({appliedPromo})</dt>
                      <dd className="font-mono">-{formatZAR(promoDiscount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-white/10 pt-4 text-base font-bold text-[#F0ECE1]">
                    <dt>Total</dt>
                    <dd className="font-mono text-xl text-[#E65A5A]">{formatZAR(total)}</dd>
                  </div>
                </dl>

                <div className="mt-6 space-y-3">
                  <Link
                    to="/checkout"
                    className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-[0.12em] text-[#08111E] transition-colors hover:bg-[#F06E6E]"
                  >
                    CHECKOUT <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/shop"
                    className="flex h-12 w-full items-center justify-center rounded-xl border border-white/15 font-display text-base font-bold uppercase tracking-wider text-zinc-200 transition-colors hover:border-white/35"
                  >
                    CONTINUE SHOPPING
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
