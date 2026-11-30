import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const { setSizeGuideOpen } = useStore();
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#060709] text-zinc-400">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        {/* Top Row: Newsletter & Brand Signature */}
        <div className="grid gap-12 border-b border-white/[0.08] pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
              Early Access · Drop Alerts
            </p>
            <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.95] tracking-tight text-[#F4F5F2] sm:text-6xl">
              GET THE NEXT DROP FIRST.
            </h2>
            <p className="mt-3 max-w-md text-sm text-zinc-400">
              Limited vault releases, authentic match-day restocks, and South African squad editions
              sent before public launch.
            </p>
          </div>

          <div className="lg:col-span-6">
            {joined ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-5 py-4 text-sm text-[#F4F5F2]">
                <Check className="h-5 w-5 text-[#C8FF00]" />
                <span>You’re in the squad. Watch your inbox before the next tunnel drop.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-3 sm:flex-row"
                aria-label="Newsletter signup"
              >
                <label htmlFor="kitlocker-newsletter" className="sr-only">
                  Email address
                </label>
                <input
                  id="kitlocker-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="h-13 flex-1 rounded-lg border border-white/12 bg-[#0E1014] px-4 text-sm text-[#F4F5F2] placeholder:text-zinc-500 focus:border-[#C8FF00] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-lg bg-[#C8FF00] px-7 font-display text-lg font-extrabold uppercase tracking-[0.12em] text-[#08090B] transition-colors hover:bg-[#d8ff4d]"
                >
                  JOIN THE SQUAD
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Link Columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center bg-[#C8FF00] font-display text-lg font-black text-[#08090B]">
                KL
              </span>
              <span className="font-display text-2xl font-black uppercase tracking-[0.14em] text-[#F4F5F2]">
                KIT LOCKER
              </span>
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-zinc-500">
              Wear the Game. Authentic football jerseys curated for collectors, supporters, and
              matchday purists across South Africa and beyond.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#F4F5F2]">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/shop?filter=new" className="transition-colors hover:text-[#C8FF00]">
                  New Drops
                </Link>
              </li>
              <li>
                <Link to="/clubs" className="transition-colors hover:text-[#C8FF00]">
                  Clubs
                </Link>
              </li>
              <li>
                <Link to="/national-teams" className="transition-colors hover:text-[#C8FF00]">
                  National Teams
                </Link>
              </li>
              <li>
                <Link to="/retro" className="transition-colors hover:text-[#C8FF00]">
                  Retro
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#F4F5F2]">Help</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/checkout" className="transition-colors hover:text-[#C8FF00]">
                  Delivery
                </Link>
              </li>
              <li>
                <Link to="/account" className="transition-colors hover:text-[#C8FF00]">
                  Returns
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="transition-colors hover:text-[#C8FF00]"
                >
                  Size Guide
                </button>
              </li>
              <li>
                <a
                  href="mailto:concierge@kitlocker.co.za"
                  className="transition-colors hover:text-[#C8FF00]"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#F4F5F2]">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/shop" className="transition-colors hover:text-[#C8FF00]">
                  Terms
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition-colors hover:text-[#C8FF00]">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition-colors hover:text-[#C8FF00]">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#F4F5F2]">Social</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {['Instagram', 'TikTok', 'YouTube', 'X'].map((network) => (
                <li key={network}>
                  <a
                    href={`#${network.toLowerCase()}`}
                    onClick={(e) => e.preventDefault()}
                    className="transition-colors hover:text-[#C8FF00]"
                  >
                    {network}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="flex flex-col justify-between gap-4 border-t border-white/[0.07] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© 2026 KIT LOCKER (Pty) Ltd. All rights reserved. Prices in ZAR.</p>
          <p className="font-mono uppercase tracking-[0.18em]">
            Rosebank, Johannesburg · V&A Waterfront, Cape Town
          </p>
        </div>
      </div>
    </footer>
  );
}
