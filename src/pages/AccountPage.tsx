import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Heart, LogOut, MapPin, Package, Plus, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { authService } from '../services/authService';
import { getProductById } from '../data/products';
import { formatShortDate, formatZAR, SOUTH_AFRICAN_PROVINCES } from '../utils/format';
import { OrderStatus, SouthAfricanProvince } from '../types/models';
import { JerseyArtwork } from '../components/product/JerseyArtwork';

const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Order Received',
  'Preparing Your Kit',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

type AuthTab = 'signin' | 'register' | 'forgot';
type AccountTab = 'orders' | 'wishlist' | 'addresses' | 'details';

export default function AccountPage() {
  const [searchParams] = useSearchParams();
  const {
    user,
    signIn,
    register,
    signOut,
    updateUserProfile,
    addSavedAddress,
    orders,
    wishlist,
    toggleWishlist,
    addToCart,
    showToast,
  } = useStore();

  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');

  // Auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [phone, setPhone] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // New Address form
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newSuburb, setNewSuburb] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newProvince, setNewProvince] = useState<SouthAfricanProvince>('Gauteng');
  const [newPostal, setNewPostal] = useState('');

  useEffect(() => {
    const tab = searchParams.get('tab') as AccountTab | null;
    if (tab && ['orders', 'wishlist', 'addresses', 'details'].includes(tab)) {
      setAccountTab(tab);
    }
  }, [searchParams]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (authTab === 'signin') {
      await signIn(email || 'jordan@kitlocker.co.za', password || 'kitlocker');
      showToast('Welcome back to MY KIT LOCKER');
    } else if (authTab === 'register') {
      await register({
        email,
        firstName: firstName || 'Alex',
        surname: surname || 'Mokoena',
        phone,
        password,
      });
      showToast('Account created — Welcome to KIT LOCKER');
    } else {
      await authService.requestPasswordReset(email);
      setResetSent(true);
    }
  };

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim() || !newCity.trim()) return;
    addSavedAddress({
      id: `addr_${Date.now()}`,
      label: `${newCity} Address`,
      streetAddress: newStreet.trim(),
      suburb: newSuburb.trim(),
      city: newCity.trim(),
      province: newProvince,
      postalCode: newPostal.trim() || '2000',
      country: 'South Africa',
    });
    setNewStreet('');
    setNewSuburb('');
    setNewCity('');
    setNewPostal('');
    setShowNewAddr(false);
    showToast('Address saved to MY KIT LOCKER');
  };

  // SIGNED-OUT AUTH VIEW
  if (!user) {
    return (
      <div className="min-h-screen bg-[#08111E] pt-28 pb-24">
        <div className="mx-auto max-w-md px-4">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            Squad Access
          </p>
          <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1]">
            MY KIT LOCKER
          </h1>

          <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#0E1B2E] p-1">
            {(
              [
                { id: 'signin', label: 'Sign In' },
                { id: 'register', label: 'Create' },
                { id: 'forgot', label: 'Reset' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setAuthTab(t.id);
                  setResetSent(false);
                }}
                className={`rounded-lg py-2 font-mono text-xs uppercase transition-colors ${
                  authTab === t.id
                    ? 'bg-[#E65A5A] font-semibold text-[#08111E]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleAuthSubmit}
            className="mt-6 space-y-4 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6"
          >
            {authTab === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-first" className="block text-xs text-zinc-400">
                    First Name
                  </label>
                  <input
                    id="reg-first"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-sur" className="block text-xs text-zinc-400">
                    Surname
                  </label>
                  <input
                    id="reg-sur"
                    type="text"
                    required
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs text-zinc-400">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@kitlocker.co.za"
                className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
              />
            </div>

            {authTab === 'register' && (
              <div>
                <label htmlFor="reg-phone" className="block text-xs text-zinc-400">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+27 82 555 0194"
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                />
              </div>
            )}

            {authTab !== 'forgot' && (
              <div>
                <label htmlFor="auth-pw" className="block text-xs text-zinc-400">
                  Password
                </label>
                <input
                  id="auth-pw"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white focus:border-[#E65A5A] focus:outline-none"
                />
              </div>
            )}

            {resetSent && (
              <p className="rounded-lg bg-[#E65A5A]/10 px-3.5 py-2.5 text-xs text-[#E65A5A]">
                Password reset instructions have been sent to {email}.
              </p>
            )}

            <button
              type="submit"
              className="h-12 w-full rounded-xl bg-[#E65A5A] font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
            >
              {authTab === 'signin'
                ? 'SIGN IN'
                : authTab === 'register'
                  ? 'CREATE ACCOUNT'
                  : 'SEND RESET LINK'}
            </button>

            {authTab === 'signin' && (
              <button
                type="button"
                onClick={() => signIn('jordan@kitlocker.co.za', 'demo')}
                className="h-11 w-full rounded-xl border border-white/12 font-mono text-xs uppercase tracking-wider text-zinc-300 hover:border-[#E65A5A] hover:text-[#E65A5A]"
              >
                Quick Demo Sign-In (Jordan Morrison)
              </button>
            )}
          </form>
        </div>
      </div>
    );
  }

  // SIGNED-IN MY KIT LOCKER DASHBOARD
  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
              {user.tier} · Member Since {user.memberSince}
            </p>
            <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1]">
              MY KIT LOCKER
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Signed in as {user.firstName} {user.surname} ({user.email})
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/12 px-4 font-mono text-xs uppercase tracking-wider text-zinc-300 hover:border-red-400/50 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </header>

        {/* Section Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
              { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'details', label: 'Personal Details', icon: UserIcon },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = accountTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setAccountTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'bg-[#E65A5A] font-semibold text-[#08111E]'
                    : 'border border-white/10 bg-[#0E1B2E] text-zinc-300 hover:border-white/25'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ORDERS TAB */}
        {accountTab === 'orders' && (
          <div className="mt-8 space-y-6">
            {orders.map((order) => {
              const statusIdx = ORDER_STATUS_STEPS.indexOf(order.status);
              return (
                <article
                  key={order.orderNumber}
                  className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          Order Number
                        </p>
                        <p className="font-mono text-base font-bold text-[#F0ECE1]">
                          {order.orderNumber}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          Date
                        </p>
                        <p className="text-sm text-zinc-300">{formatShortDate(order.createdAt)}</p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          Total
                        </p>
                        <p className="font-mono text-sm font-semibold text-[#E65A5A]">
                          {formatZAR(order.total)}
                        </p>
                      </div>
                    </div>

                    <span className="border border-[#E65A5A]/45 bg-[#E65A5A]/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#E65A5A]">
                      {order.status}
                    </span>
                  </div>

                  {/* 5-Stage Status Tracker */}
                  <div className="mt-5 grid grid-cols-5 gap-2">
                    {ORDER_STATUS_STEPS.map((st, idx) => {
                      const done = idx <= statusIdx;
                      return (
                        <div key={st} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              done ? 'bg-[#E65A5A]' : 'bg-white/10'
                            }`}
                          />
                          <p
                            className={`font-mono text-[9px] uppercase tracking-wider sm:text-[10px] ${
                              done ? 'text-zinc-200' : 'text-zinc-600'
                            }`}
                          >
                            {st}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Products in Order */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {order.items.map((item, idx) => {
                      const prod = getProductById(item.productId);
                      return (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0A1525] p-3"
                        >
                          {prod && (
                            <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-[#15263F] p-1">
                              <JerseyArtwork
                                design={prod.design}
                                imageUrl={prod.imageUrl}
                                view={item.personalisation ? 'back' : 'front'}
                                personalisation={item.personalisation}
                                className="h-full w-auto"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-lg font-bold uppercase text-white">
                              {item.productName}
                            </p>
                            <p className="font-mono text-[11px] text-zinc-400">
                              Qty {item.quantity} · Size {item.size} · {item.version}
                            </p>
                          </div>
                          <span className="font-mono text-xs text-white">
                            {formatZAR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* WISHLIST TAB */}
        {accountTab === 'wishlist' && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.length === 0 ? (
              <p className="text-zinc-400">No jerseys saved to your wishlist yet.</p>
            ) : (
              wishlist.map((w) => {
                const product = getProductById(w.productId);
                if (!product) return null;
                return (
                  <div
                    key={w.productId}
                    className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-4"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#15263F] p-2"
                    >
                      <JerseyArtwork design={product.design} imageUrl={product.imageUrl} className="h-full w-auto" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${product.id}`}
                        className="block truncate font-display text-xl font-bold uppercase text-white hover:text-[#E65A5A]"
                      >
                        {product.name}
                      </Link>
                      <p className="font-mono text-xs text-zinc-400">{formatZAR(product.price)}</p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({ product, size: 'L', version: 'Fan Version', openDrawer: true })
                          }
                          className="rounded-lg bg-[#E65A5A] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase text-[#08111E]"
                        >
                          Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="rounded-lg border border-white/12 px-3 py-1.5 font-mono text-[11px] uppercase text-zinc-400 hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* SAVED ADDRESSES TAB */}
        {accountTab === 'addresses' && (
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {user.savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-5"
                >
                  <p className="font-mono text-xs uppercase tracking-wider text-[#E65A5A]">
                    {addr.label || 'Saved Address'}
                  </p>
                  <p className="mt-2 text-sm text-white">{addr.streetAddress}</p>
                  <p className="text-sm text-zinc-400">
                    {addr.suburb}, {addr.city}
                  </p>
                  <p className="text-sm text-zinc-400">
                    {addr.province}, {addr.postalCode}, {addr.country}
                  </p>
                </div>
              ))}

              <button
                type="button"
                onClick={() => setShowNewAddr((s) => !s)}
                className="flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 text-zinc-400 transition-colors hover:border-[#E65A5A] hover:text-[#E65A5A]"
              >
                <Plus className="h-5 w-5" />
                <span className="font-mono text-xs uppercase tracking-wider">Add New Address</span>
              </button>
            </div>

            {showNewAddr && (
              <form
                onSubmit={handleAddAddress}
                className="max-w-xl space-y-4 rounded-2xl border border-white/10 bg-[#0E1B2E] p-6"
              >
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  New South African Address
                </h2>
                <input
                  required
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  placeholder="Street Address"
                  className="h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    value={newSuburb}
                    onChange={(e) => setNewSuburb(e.target.value)}
                    placeholder="Suburb"
                    className="h-11 rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                  />
                  <input
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="City"
                    className="h-11 rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newProvince}
                    onChange={(e) => setNewProvince(e.target.value as SouthAfricanProvince)}
                    className="h-11 rounded-lg border border-white/12 bg-[#08111E] px-3 text-sm text-white"
                  >
                    {SOUTH_AFRICAN_PROVINCES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={newPostal}
                    onChange={(e) => setNewPostal(e.target.value)}
                    placeholder="Postal Code"
                    className="h-11 rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 rounded-lg bg-[#E65A5A] px-6 font-display text-lg font-black uppercase text-[#08111E]"
                >
                  Save Address
                </button>
              </form>
            )}
          </div>
        )}

        {/* PERSONAL DETAILS TAB */}
        {accountTab === 'details' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast('Profile details updated');
            }}
            className="mt-8 max-w-xl space-y-4 rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-zinc-400">First Name</label>
                <input
                  value={user.firstName}
                  onChange={(e) => updateUserProfile({ firstName: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400">Surname</label>
                <input
                  value={user.surname}
                  onChange={(e) => updateUserProfile({ surname: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-400">Email</label>
              <input
                type="email"
                value={user.email}
                onChange={(e) => updateUserProfile({ email: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400">Phone</label>
              <input
                value={user.phone}
                onChange={(e) => updateUserProfile({ phone: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#08111E] px-3.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E65A5A] px-6 font-display text-lg font-black uppercase text-[#08111E]"
            >
              <Check className="h-4 w-4" /> Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
