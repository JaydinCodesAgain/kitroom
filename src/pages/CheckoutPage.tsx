import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../data/products';
import {
  Address,
  Customer,
  DeliveryMethod,
  DeliveryMethodId,
  Order,
  PaymentMethodId,
  SouthAfricanProvince,
} from '../types/models';
import {
  formatZAR,
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  SOUTH_AFRICAN_PROVINCES,
} from '../utils/format';
import { createPaymentIntent } from '../services/paymentAdapter';
import { JerseyArtwork } from '../components/product/JerseyArtwork';

const DELIVERY_OPTIONS: DeliveryMethod[] = [
  {
    id: 'standard',
    name: 'Standard Delivery',
    eta: '2–5 business days',
    description: 'Tracked courier nationwide across all 9 South African provinces.',
    cost: 95,
    freeOverThreshold: true,
  },
  {
    id: 'express',
    name: 'Express Delivery',
    eta: '1–2 business days',
    description: 'Priority air-freight courier to major SA metros.',
    cost: 175,
  },
  {
    id: 'collection',
    name: 'Collection',
    eta: 'Ready within 24 hours',
    description: 'Collect at KIT LOCKER Rosebank (JHB) or V&A Waterfront (CPT).',
    cost: 0,
  },
];

const PROGRESS_LABELS = ['BAG', 'DETAILS', 'DELIVERY', 'PAYMENT', 'CONFIRMATION'] as const;

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    appliedPromo,
    promoDiscount,
    clearCart,
    user,
    signIn,
    recordOrder,
  } = useStore();

  // Internal 6-step flow: 1 Customer -> 2 Address -> 3 Delivery -> 4 Payment -> 5 Review -> 6 Confirmation
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [authMode, setAuthMode] = useState<'guest' | 'signin'>('guest');
  const [signInPassword, setSignInPassword] = useState('');

  const [customer, setCustomer] = useState<Customer>({
    email: user?.email || '',
    firstName: user?.firstName || '',
    surname: user?.surname || '',
    phone: user?.phone || '',
    isGuest: !user,
  });

  const defaultAddr = user?.savedAddresses?.[0];
  const [address, setAddress] = useState<Address>({
    id: defaultAddr?.id || 'checkout_addr',
    streetAddress: defaultAddr?.streetAddress || '',
    suburb: defaultAddr?.suburb || '',
    city: defaultAddr?.city || '',
    province: defaultAddr?.province || 'Gauteng',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'South Africa',
  });

  const [deliveryId, setDeliveryId] = useState<DeliveryMethodId>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('payfast');
  const [cardHolderName, setCardHolderName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];

  const effectiveDeliveryCost =
    selectedDelivery.id === 'standard' &&
    (subtotal >= FREE_SHIPPING_THRESHOLD || appliedPromo === 'FREESHIP')
      ? 0
      : selectedDelivery.cost;

  const grandTotal = Math.max(0, subtotal - promoDiscount + effectiveDeliveryCost);

  // Map internal 6 steps to top 5 visual milestones: BAG -> DETAILS -> DELIVERY -> PAYMENT -> CONFIRMATION
  const activeMilestoneIndex =
    step <= 2 ? 1 : step === 3 ? 2 : step === 4 || step === 5 ? 3 : 4;

  const validateStep1 = () => {
    const next: Record<string, string> = {};
    if (!customer.email.trim() || !customer.email.includes('@')) {
      next.email = 'Please enter a valid email address.';
    }
    if (!customer.firstName.trim()) next.firstName = 'First name is required.';
    if (!customer.surname.trim()) next.surname = 'Surname is required.';
    if (!customer.phone.trim() || customer.phone.replace(/\D/g, '').length < 9) {
      next.phone = 'Enter a valid South African or international phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep2 = () => {
    const next: Record<string, string> = {};
    if (!address.streetAddress.trim()) next.streetAddress = 'Street address is required.';
    if (!address.suburb.trim()) next.suburb = 'Suburb is required.';
    if (!address.city.trim()) next.city = 'City is required.';
    if (!address.postalCode.trim()) next.postalCode = 'Postal code is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleQuickSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!customer.email.includes('@')) {
      setErrors({ email: 'Enter your email address to sign in.' });
      return;
    }
    const loggedIn = await signIn(customer.email, signInPassword || 'demo');
    setCustomer({
      id: loggedIn.id,
      email: loggedIn.email,
      firstName: loggedIn.firstName,
      surname: loggedIn.surname,
      phone: loggedIn.phone,
      isGuest: false,
    });
    if (loggedIn.savedAddresses[0]) {
      setAddress(loggedIn.savedAddresses[0]);
    }
    setAuthMode('guest');
    setErrors({});
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    const orderNumber = generateOrderNumber();

    try {
      // Structured payment provider adapter call (never stores raw card details)
      const paymentResult = await createPaymentIntent({
        amountZAR: grandTotal,
        currency: 'ZAR',
        method: paymentMethod,
        customerEmail: customer.email,
        orderReference: orderNumber,
      });

      const orderItems = cart
        .map((item) => {
          const prod = getProductById(item.productId);
          if (!prod) return null;
          return {
            productId: prod.id,
            productName: prod.name,
            club: prod.club,
            size: item.size,
            version: item.version,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            personalisation: item.personalisation,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const newOrder: Order = {
        orderNumber,
        createdAt: new Date().toISOString(),
        status: 'Order Received',
        estimatedDelivery: selectedDelivery.eta,
        customer,
        address,
        deliveryMethod: { ...selectedDelivery, cost: effectiveDeliveryCost },
        paymentMethod,
        paymentProviderReference: paymentResult.reference,
        items: orderItems,
        subtotal,
        deliveryCost: effectiveDeliveryCost,
        discount: promoDiscount,
        promoCode: appliedPromo ?? undefined,
        total: grandTotal,
      };

      recordOrder(newOrder);
      setCompletedOrder(newOrder);
      clearCart();
      setStep(6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && step !== 6) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 pt-24 text-center">
        <h1 className="font-display text-5xl font-black uppercase text-[#F0ECE1]">
          Your Kit Bag Is Empty
        </h1>
        <p className="mt-2 text-sm text-zinc-400">Add a jersey before heading to checkout.</p>
        <Link
          to="/shop"
          className="mt-6 rounded-xl bg-[#E65A5A] px-7 py-3.5 font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
        >
          Shop Jerseys
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Progress Step Bar */}
        <nav aria-label="Checkout progress" className="mb-10">
          <ol className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] px-4 py-4 sm:px-6">
            {PROGRESS_LABELS.map((label, idx) => {
              const completed = idx < activeMilestoneIndex || step === 6;
              const current = idx === activeMilestoneIndex && step !== 6;
              return (
                <li key={label} className="flex items-center gap-2">
                  <motion.span
                    animate={{
                      backgroundColor: completed
                        ? '#E65A5A'
                        : current
                          ? '#F0ECE1'
                          : 'rgba(255,255,255,0.08)',
                      color: completed || current ? '#08111E' : '#9499A6',
                    }}
                    className="flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                  >
                    {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </motion.span>
                  <span
                    className={`font-mono text-[11px] tracking-[0.16em] ${
                      completed || current ? 'font-semibold text-[#F0ECE1]' : 'text-zinc-500'
                    }`}
                  >
                    {label}
                  </span>
                  {idx < PROGRESS_LABELS.length - 1 && (
                    <span className="ml-2 hidden text-zinc-700 sm:inline">→</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* STEP 6: CONFIRMATION SCREEN */}
        {step === 6 && completedOrder ? (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#E65A5A]/30 bg-[#0E1B2E]"
          >
            <div className="border-b border-white/10 bg-gradient-to-br from-[#E65A5A]/15 via-transparent to-transparent p-8 sm:p-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E65A5A] text-[#08111E]">
                <Check className="h-7 w-7 stroke-[3]" />
              </div>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
                Order Confirmed · {completedOrder.orderNumber}
              </p>
              <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1] sm:text-7xl">
                YOU’RE ON THE TEAM.
              </h1>
              <p className="mt-3 text-sm text-zinc-300">
                Confirmation sent to <strong>{completedOrder.customer.email}</strong>. Our kitmen
                are preparing your order.
              </p>
            </div>

            <div className="space-y-6 p-8 sm:p-10">
              <div className="grid gap-4 rounded-2xl border border-white/[0.08] bg-[#0A1525] p-5 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Order Number
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#E65A5A]">
                    {completedOrder.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Estimated Delivery
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {completedOrder.estimatedDelivery}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    Order Total
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-white">
                    {formatZAR(completedOrder.total)}
                  </p>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0A1525] p-5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Delivery Address · {completedOrder.deliveryMethod.name}
                </p>
                <p className="mt-1.5 text-sm text-zinc-200">
                  {completedOrder.customer.firstName} {completedOrder.customer.surname} ·{' '}
                  {completedOrder.address.streetAddress}, {completedOrder.address.suburb},{' '}
                  {completedOrder.address.city}, {completedOrder.address.province},{' '}
                  {completedOrder.address.postalCode}, {completedOrder.address.country}
                </p>
              </div>

              {/* Purchased Products */}
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
                  Purchased Kits
                </p>
                <ul className="mt-3 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.08] bg-[#0A1525] px-5">
                  {completedOrder.items.map((item, idx) => (
                    <li key={`${item.productId}-${idx}`} className="flex justify-between py-4 text-sm">
                      <div>
                        <p className="font-display text-lg font-bold uppercase text-white">
                          {item.productName} × {item.quantity}
                        </p>
                        <p className="font-mono text-xs text-zinc-400">
                          Size {item.size} · {item.version}
                          {item.personalisation?.enabled
                            ? ` · ${item.personalisation.playerName} #${item.personalisation.number}`
                            : ''}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-white">
                        {formatZAR(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Link
                  to="/account?tab=orders"
                  className="flex h-13 flex-1 items-center justify-center rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
                >
                  TRACK ORDER
                </Link>
                <Link
                  to="/shop"
                  className="flex h-13 flex-1 items-center justify-center rounded-xl border border-white/15 font-display text-xl font-bold uppercase tracking-wider text-white hover:border-white/40"
                >
                  CONTINUE SHOPPING
                </Link>
              </div>
            </div>
          </motion.section>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            {/* LEFT: ACTIVE CHECKOUT STEP */}
            <div className="lg:col-span-7">
              {/* STEP 1: CUSTOMER DETAILS */}
              {step === 1 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                        Step 1 of 5
                      </p>
                      <h1 className="mt-1 font-display text-4xl font-black uppercase text-[#F0ECE1]">
                        CUSTOMER DETAILS
                      </h1>
                    </div>
                    {!user && (
                      <div className="flex rounded-lg border border-white/10 bg-[#08111E] p-1">
                        <button
                          type="button"
                          onClick={() => setAuthMode('guest')}
                          className={`rounded px-3 py-1.5 font-mono text-[11px] uppercase ${
                            authMode === 'guest'
                              ? 'bg-[#E65A5A] font-semibold text-[#08111E]'
                              : 'text-zinc-400'
                          }`}
                        >
                          Guest
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuthMode('signin')}
                          className={`rounded px-3 py-1.5 font-mono text-[11px] uppercase ${
                            authMode === 'signin'
                              ? 'bg-[#E65A5A] font-semibold text-[#08111E]'
                              : 'text-zinc-400'
                          }`}
                        >
                          Sign In
                        </button>
                      </div>
                    )}
                  </div>

                  {authMode === 'signin' && !user ? (
                    <form onSubmit={handleQuickSignIn} className="mt-6 space-y-4">
                      <div>
                        <label htmlFor="signin-email" className="block text-xs text-zinc-400">
                          Email
                        </label>
                        <input
                          id="signin-email"
                          type="email"
                          required
                          value={customer.email}
                          onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                          placeholder="you@example.co.za"
                        />
                      </div>
                      <div>
                        <label htmlFor="signin-pw" className="block text-xs text-zinc-400">
                          Password
                        </label>
                        <input
                          id="signin-pw"
                          type="password"
                          value={signInPassword}
                          onChange={(e) => setSignInPassword(e.target.value)}
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                          placeholder="••••••••"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-12 w-full rounded-xl bg-[#F0ECE1] font-display text-lg font-black uppercase tracking-wider text-[#08111E]"
                      >
                        Sign In & Auto-Fill Details
                      </button>
                    </form>
                  ) : (
                    <div className="mt-6 space-y-4">
                      <div>
                        <label htmlFor="cust-email" className="block text-xs text-zinc-400">
                          Email Address *
                        </label>
                        <input
                          id="cust-email"
                          type="email"
                          value={customer.email}
                          onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                          placeholder="jordan@kitlocker.co.za"
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cust-first" className="block text-xs text-zinc-400">
                            First Name *
                          </label>
                          <input
                            id="cust-first"
                            type="text"
                            value={customer.firstName}
                            onChange={(e) =>
                              setCustomer({ ...customer, firstName: e.target.value })
                            }
                            placeholder="Jordan"
                            className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                          />
                          {errors.firstName && (
                            <p className="mt-1 text-xs text-red-400">{errors.firstName}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="cust-surname" className="block text-xs text-zinc-400">
                            Surname *
                          </label>
                          <input
                            id="cust-surname"
                            type="text"
                            value={customer.surname}
                            onChange={(e) => setCustomer({ ...customer, surname: e.target.value })}
                            placeholder="Morrison"
                            className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                          />
                          {errors.surname && (
                            <p className="mt-1 text-xs text-red-400">{errors.surname}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="cust-phone" className="block text-xs text-zinc-400">
                          Phone Number (for Courier SMS updates) *
                        </label>
                        <input
                          id="cust-phone"
                          type="tel"
                          value={customer.phone}
                          onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                          placeholder="+27 82 555 0194"
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                        )}
                      </div>

                      <div className="pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (validateStep1()) setStep(2);
                          }}
                          className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
                        >
                          Continue to Delivery Address <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* STEP 2: DELIVERY ADDRESS */}
              {step === 2 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6 sm:p-8">
                  <div className="border-b border-white/[0.08] pb-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                      Step 2 of 5
                    </p>
                    <h1 className="mt-1 flex items-center gap-2.5 font-display text-4xl font-black uppercase text-[#F0ECE1]">
                      <MapPin className="h-7 w-7 text-[#E65A5A]" />
                      DELIVERY ADDRESS
                    </h1>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="addr-street" className="block text-xs text-zinc-400">
                        Street Address *
                      </label>
                      <input
                        id="addr-street"
                        type="text"
                        value={address.streetAddress}
                        onChange={(e) =>
                          setAddress({ ...address, streetAddress: e.target.value })
                        }
                        placeholder="42 Tyrwhitt Avenue"
                        className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                      />
                      {errors.streetAddress && (
                        <p className="mt-1 text-xs text-red-400">{errors.streetAddress}</p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="addr-suburb" className="block text-xs text-zinc-400">
                          Suburb *
                        </label>
                        <input
                          id="addr-suburb"
                          type="text"
                          value={address.suburb}
                          onChange={(e) => setAddress({ ...address, suburb: e.target.value })}
                          placeholder="Rosebank"
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        />
                        {errors.suburb && (
                          <p className="mt-1 text-xs text-red-400">{errors.suburb}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="addr-city" className="block text-xs text-zinc-400">
                          City *
                        </label>
                        <input
                          id="addr-city"
                          type="text"
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                          placeholder="Johannesburg"
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        />
                        {errors.city && (
                          <p className="mt-1 text-xs text-red-400">{errors.city}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="addr-province" className="block text-xs text-zinc-400">
                          Province *
                        </label>
                        <select
                          id="addr-province"
                          value={address.province}
                          onChange={(e) =>
                            setAddress({
                              ...address,
                              province: e.target.value as SouthAfricanProvince,
                            })
                          }
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-3 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        >
                          {SOUTH_AFRICAN_PROVINCES.map((prov) => (
                            <option key={prov} value={prov}>
                              {prov}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="addr-postal" className="block text-xs text-zinc-400">
                          Postal Code *
                        </label>
                        <input
                          id="addr-postal"
                          type="text"
                          value={address.postalCode}
                          onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                          placeholder="2196"
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-4 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        />
                        {errors.postalCode && (
                          <p className="mt-1 text-xs text-red-400">{errors.postalCode}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="addr-country" className="block text-xs text-zinc-400">
                          Country
                        </label>
                        <select
                          id="addr-country"
                          value={address.country}
                          onChange={(e) => setAddress({ ...address, country: e.target.value })}
                          className="mt-1.5 h-12 w-full rounded-lg border border-white/12 bg-[#08111E] px-3 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                        >
                          <option value="South Africa">South Africa</option>
                          <option value="Namibia">Namibia</option>
                          <option value="Botswana">Botswana</option>
                          <option value="United Kingdom">United Kingdom</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex h-13 items-center gap-2 rounded-xl border border-white/15 px-5 font-mono text-xs uppercase text-zinc-300"
                      >
                        <ArrowLeft className="h-4 w-4" /> Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (validateStep2()) setStep(3);
                        }}
                        className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
                      >
                        Continue to Delivery Method <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* STEP 3: DELIVERY METHOD */}
              {step === 3 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6 sm:p-8">
                  <div className="border-b border-white/[0.08] pb-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                      Step 3 of 5
                    </p>
                    <h1 className="mt-1 flex items-center gap-2.5 font-display text-4xl font-black uppercase text-[#F0ECE1]">
                      <Truck className="h-7 w-7 text-[#E65A5A]" />
                      DELIVERY METHOD
                    </h1>
                  </div>

                  <div className="mt-6 space-y-3">
                    {DELIVERY_OPTIONS.map((opt) => {
                      const active = deliveryId === opt.id;
                      const cost =
                        opt.id === 'standard' &&
                        (subtotal >= FREE_SHIPPING_THRESHOLD || appliedPromo === 'FREESHIP')
                          ? 0
                          : opt.cost;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryId(opt.id)}
                          className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-5 text-left transition-all ${
                            active
                              ? 'border-[#E65A5A] bg-[#E65A5A]/[0.07]'
                              : 'border-white/10 bg-[#0A1525] hover:border-white/25'
                          }`}
                        >
                          <div>
                            <p className="font-display text-2xl font-bold uppercase text-[#F0ECE1]">
                              {opt.name}
                            </p>
                            <p className="font-mono text-xs uppercase tracking-wider text-[#E65A5A]">
                              {opt.eta}
                            </p>
                            <p className="mt-1 text-sm text-zinc-400">{opt.description}</p>
                          </div>
                          <span className="shrink-0 font-mono text-base font-bold text-white">
                            {cost === 0 ? 'FREE' : formatZAR(cost)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex h-13 items-center gap-2 rounded-xl border border-white/15 px-5 font-mono text-xs uppercase text-zinc-300"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
                    >
                      Continue to Payment <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              )}

              {/* STEP 4: PAYMENT (INTEGRATION-READY, NO RAW CARD STORAGE) */}
              {step === 4 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6 sm:p-8">
                  <div className="border-b border-white/[0.08] pb-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                      Step 4 of 5
                    </p>
                    <h1 className="mt-1 flex items-center gap-2.5 font-display text-4xl font-black uppercase text-[#F0ECE1]">
                      <Lock className="h-6 w-6 text-[#E65A5A]" />
                      PAYMENT METHOD
                    </h1>
                  </div>

                  <div className="mt-6 space-y-3">
                    {(
                      [
                        {
                          id: 'payfast' as PaymentMethodId,
                          label: 'PayFast',
                          desc: 'Instant EFT, South African bank apps, Zapper & SnapScan.',
                          icon: ShieldCheck,
                        },
                        {
                          id: 'card' as PaymentMethodId,
                          label: 'Credit / Debit Card',
                          desc: 'Visa, Mastercard & Amex via PCI-DSS hosted tokenization (Peach Payments / Stripe).',
                          icon: CreditCard,
                        },
                        {
                          id: 'apple_pay' as PaymentMethodId,
                          label: 'Apple Pay',
                          desc: 'Express biometric checkout on Safari & Apple devices.',
                          icon: Smartphone,
                        },
                        {
                          id: 'google_pay' as PaymentMethodId,
                          label: 'Google Pay',
                          desc: 'Fast tokenized checkout via Google Wallet.',
                          icon: Smartphone,
                        },
                      ]
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                            active
                              ? 'border-[#E65A5A] bg-[#E65A5A]/[0.07]'
                              : 'border-white/10 bg-[#0A1525] hover:border-white/25'
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-[#E65A5A]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-display text-xl font-bold uppercase text-[#F0ECE1]">
                              {m.label}
                            </p>
                            <p className="text-xs text-zinc-400">{m.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="mt-5 rounded-xl border border-white/10 bg-[#0A1525] p-4">
                      <label htmlFor="cardholder" className="block text-xs text-zinc-400">
                        Name on Card
                      </label>
                      <input
                        id="cardholder"
                        type="text"
                        value={cardHolderName}
                        onChange={(e) => setCardHolderName(e.target.value)}
                        placeholder={`${customer.firstName} ${customer.surname}`.trim() || 'J MORRISON'}
                        className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                      />
                      <div className="mt-3 rounded-lg border border-dashed border-white/15 bg-white/[0.02] p-3 text-xs text-zinc-400">
                        <strong className="text-zinc-200">Secure Hosted Card Element Ready:</strong>{' '}
                        Raw card numbers and CVV are never collected or stored in browser state.
                        Mount Peach Payments CopyAndPay or Stripe Elements inside this slot in
                        production.
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex h-13 items-center gap-2 rounded-xl border border-white/15 px-5 font-mono text-xs uppercase text-zinc-300"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
                    >
                      Review Order <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              )}

              {/* STEP 5: REVIEW & PLACE ORDER */}
              {step === 5 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6 sm:p-8">
                  <div className="border-b border-white/[0.08] pb-5">
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                      Step 5 of 5
                    </p>
                    <h1 className="mt-1 flex items-center gap-2.5 font-display text-4xl font-black uppercase text-[#F0ECE1]">
                      <Package className="h-7 w-7 text-[#E65A5A]" />
                      REVIEW YOUR ORDER
                    </h1>
                  </div>

                  <div className="mt-6 space-y-4 text-sm">
                    <div className="rounded-xl border border-white/[0.08] bg-[#0A1525] p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                          Customer & Delivery
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="font-mono text-[11px] uppercase text-[#E65A5A] hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="mt-2 font-medium text-white">
                        {customer.firstName} {customer.surname} · {customer.email} · {customer.phone}
                      </p>
                      <p className="mt-1 text-zinc-400">
                        {address.streetAddress}, {address.suburb}, {address.city},{' '}
                        {address.province}, {address.postalCode}, {address.country}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.08] bg-[#0A1525] p-4">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                          Delivery Method
                        </span>
                        <p className="mt-1.5 font-semibold text-white">{selectedDelivery.name}</p>
                        <p className="text-xs text-zinc-400">{selectedDelivery.eta}</p>
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#0A1525] p-4">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                          Payment Provider
                        </span>
                        <p className="mt-1.5 font-semibold uppercase text-white">
                          {paymentMethod.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-zinc-400">Encrypted checkout adapter</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="inline-flex h-14 items-center gap-2 rounded-xl border border-white/15 px-5 font-mono text-xs uppercase text-zinc-300"
                    >
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handlePlaceOrder}
                      className="inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-2xl font-black uppercase tracking-[0.12em] text-[#08111E] transition-opacity disabled:opacity-60"
                    >
                      {submitting ? 'CONFIRMING ORDER...' : `PLACE ORDER · ${formatZAR(grandTotal)}`}
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT: PERSISTENT ORDER SUMMARY */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6">
                <h2 className="font-display text-2xl font-black uppercase text-[#F0ECE1]">
                  KIT BAG SUMMARY ({cart.reduce((s, i) => s + i.quantity, 0)})
                </h2>

                <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={item.key}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0A1525] p-2.5"
                      >
                        <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-[#15263F] p-1">
                          <JerseyArtwork
                            design={product.design}
                            imageUrl={product.imageUrl}
                            view={item.personalisation ? 'back' : 'front'}
                            personalisation={item.personalisation}
                            className="h-full w-auto"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base font-bold uppercase text-white">
                            {product.name}
                          </p>
                          <p className="font-mono text-[10px] uppercase text-zinc-400">
                            Qty {item.quantity} · Size {item.size} · {item.version}
                          </p>
                          {item.personalisation?.enabled && (
                            <p className="font-mono text-[10px] text-[#E65A5A]">
                              {item.personalisation.playerName} #{item.personalisation.number}
                            </p>
                          )}
                        </div>
                        <span className="font-mono text-xs font-semibold text-white">
                          {formatZAR(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm">
                  <div className="flex justify-between text-zinc-400">
                    <dt>Subtotal</dt>
                    <dd className="font-mono text-white">{formatZAR(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <dt>Delivery ({selectedDelivery.name})</dt>
                    <dd className="font-mono text-white">
                      {effectiveDeliveryCost === 0 ? 'FREE' : formatZAR(effectiveDeliveryCost)}
                    </dd>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-[#E65A5A]">
                      <dt>Discount ({appliedPromo})</dt>
                      <dd className="font-mono">-{formatZAR(promoDiscount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
                    <dt>Total (ZAR)</dt>
                    <dd className="font-mono text-xl text-[#E65A5A]">{formatZAR(grandTotal)}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
