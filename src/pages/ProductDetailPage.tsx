import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Heart,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getProductById, getRelatedProducts } from '../data/products';
import { JerseySize, KitVersion } from '../types/models';
import { formatZAR, PERSONALISATION_FEE } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { JerseyArtwork } from '../components/product/JerseyArtwork';
import { ProductCard } from '../components/product/ProductCard';
import { MagneticButton } from '../components/ui/MagneticButton';

type InfoTab = 'details' | 'materials' | 'authenticity' | 'shipping' | 'returns';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, isWishlisted, toggleWishlist, setSizeGuideOpen } = useStore();

  const product = id ? getProductById(id) : undefined;

  const [size, setSize] = useState<JerseySize>('L');
  const [version, setVersion] = useState<KitVersion>('Fan Version');
  const [customEnabled, setCustomEnabled] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [playerNumber, setPlayerNumber] = useState('');
  const [studioView, setStudioView] = useState<'front' | 'back' | 'fabric'>('front');
  const [zoom, setZoom] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<InfoTab>('details');
  const [addPulse, setAddPulse] = useState(false);

  useEffect(() => {
    setSize('L');
    setVersion('Fan Version');
    setCustomEnabled(false);
    setPlayerName('');
    setPlayerNumber('');
    setStudioView('front');
    setZoom(1);
  }, [id]);

  if (!product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-24 text-center">
        <h1 className="font-display text-5xl font-black uppercase text-[#F0ECE1]">
          Jersey Not Found
        </h1>
        <Link
          to="/shop"
          className="mt-6 rounded-lg bg-[#E65A5A] px-6 py-3 font-display text-lg font-extrabold uppercase text-[#08111E]"
        >
          Return to Catalogue
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const related = getRelatedProducts(product, 4);

  const hasValidCustom =
    customEnabled && Boolean(playerName.trim() || playerNumber.trim());

  const activePrice =
    product.price +
    (version === 'Player Version' ? product.playerVersionDelta : 0) +
    (hasValidCustom ? PERSONALISATION_FEE : 0);

  const personalisationPayload = hasValidCustom
    ? {
        enabled: true,
        playerName: playerName.trim().toUpperCase(),
        number: playerNumber.trim(),
        fee: PERSONALISATION_FEE,
      }
    : undefined;

  const handleAddToBag = (goToCheckout = false) => {
    addToCart({
      product,
      size,
      version,
      personalisation: personalisationPayload,
      openDrawer: !goToCheckout,
    });
    setAddPulse(true);
    setTimeout(() => setAddPulse(false), 550);
    if (goToCheckout) {
      navigate('/checkout');
    }
  };

  const handleCustomInput = (nextName: string, nextNum: string) => {
    setPlayerName(nextName.replace(/[^a-zA-Z\s-]/g, '').slice(0, 14));
    setPlayerNumber(nextNum.replace(/[^0-9]/g, '').slice(0, 2));
    if (nextName.trim() || nextNum.trim()) {
      setStudioView('back');
    }
  };

  const accordionItems: { id: InfoTab; title: string; content: React.ReactNode }[] = [
    {
      id: 'details',
      title: 'Description & Jersey Details',
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-zinc-300">
          <p>{product.description}</p>
          <p className="font-editorial text-lg italic text-[#E65A5A]">“{product.storyNote}”</p>
          <ul className="list-disc space-y-1.5 pl-5 text-zinc-400">
            {product.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: 'materials',
      title: 'Materials & Care',
      content: (
        <div className="space-y-2 text-sm text-zinc-300">
          <p>{product.materials}</p>
          <p className="text-zinc-400">
            Wash cold inside-out at 30°C. Do not tumble dry or iron directly over heat-sealed
            crests, sponsor marks, or personalised player namesets.
          </p>
        </div>
      ),
    },
    {
      id: 'authenticity',
      title: 'Authenticity Guarantee',
      content: (
        <p className="text-sm leading-relaxed text-zinc-300">{product.authenticityNote}</p>
      ),
    },
    {
      id: 'shipping',
      title: 'South Africa & Global Shipping',
      content: (
        <div className="space-y-2 text-sm text-zinc-300">
          <p>
            <strong>Standard Delivery (2–5 business days):</strong> R95 — Free on orders over R2 000.
          </p>
          <p>
            <strong>Express Overnight Delivery (1–2 business days):</strong> R175 across Johannesburg,
            Pretoria, Cape Town, and Durban.
          </p>
          <p>
            <strong>Click & Collect:</strong> Complimentary collection at KIT LOCKER Rosebank or V&A
            Waterfront.
          </p>
        </div>
      ),
    },
    {
      id: 'returns',
      title: 'Returns & Exchanges',
      content: (
        <p className="text-sm leading-relaxed text-zinc-300">
          Free 30-day size exchanges and returns on unworn shirts with original tags intact. Please
          note that personalised jerseys with custom name & number printing are made to order and
          final sale unless faulty.
        </p>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#08111E] pt-20 pb-28 lg:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="py-5 font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-white">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span className="text-zinc-300">{product.club}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* LEFT: LIGHTWEIGHT, ZERO-BLOAT STUDIO KIT VIEWER */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden border border-white/[0.08] bg-[#0D192B]">
              {/* Clean Architectural Top View Tabs */}
              <div className="relative z-20 flex items-center justify-between border-b border-white/[0.08] px-4 sm:px-5">
                <div className="flex items-center gap-5">
                  {(
                    [
                      { id: 'front', label: 'Front' },
                      { id: 'back', label: 'Back Print' },
                      { id: 'fabric', label: 'Fabric Detail' },
                    ] as const
                  ).map((tab) => {
                    const active = studioView === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStudioView(tab.id)}
                        className={`relative py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                          active ? 'text-[#F0ECE1]' : 'text-zinc-500 hover:text-zinc-200'
                        }`}
                      >
                        {tab.label}
                        {active && (
                          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E65A5A]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                    className="flex h-8 w-8 items-center justify-center border border-white/10 text-zinc-300 hover:border-white/30"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="hidden w-10 text-center font-mono text-[11px] text-zinc-400 sm:inline">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                    className="flex h-8 w-8 items-center justify-center border border-white/10 text-zinc-300 hover:border-white/30"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Main Kit Stage */}
              <motion.div
                animate={{ scale: addPulse ? 0.96 : 1 }}
                transition={{ duration: 0.25 }}
                className="relative z-10 flex h-[340px] items-center justify-center overflow-hidden sm:h-[510px]"
              >
                {studioView === 'fabric' ? (
                  <img
                    src="/images/fabric-craft-macro.jpg"
                    alt={`${product.name} engineered fabric macro`}
                    className="h-full w-full object-cover transition-transform duration-300"
                    style={{ transform: `scale(${zoom})` }}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center p-6 transition-transform duration-300 sm:p-10"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    <JerseyArtwork
                      design={product.design}
                      imageUrl={product.imageUrl}
                      view={studioView}
                      personalisation={
                        customEnabled ? { playerName, number: playerNumber } : undefined
                      }
                      className="h-full max-h-[420px] w-auto"
                      alt={`${product.name} ${studioView} view`}
                    />
                  </div>
                )}
              </motion.div>
            </div>

            {/* Thumbnail Strip (Front, Back, Fabric Macro) */}
            <div className="mt-3 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setStudioView('front')}
                className={`flex items-center gap-3 border bg-[#0E1B2E] p-3 text-left transition-colors ${
                  studioView === 'front' ? 'border-[#E65A5A]' : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <JerseyArtwork design={product.design} imageUrl={product.imageUrl} view="front" className="h-12 w-10 shrink-0 sm:h-14 sm:w-12" />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-400">01</p>
                  <p className="truncate font-display text-base font-bold uppercase text-[#F0ECE1] sm:text-lg">Front</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStudioView('back')}
                className={`flex items-center gap-3 border bg-[#0E1B2E] p-3 text-left transition-colors ${
                  studioView === 'back' ? 'border-[#E65A5A]' : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <JerseyArtwork
                  design={product.design}
                  view="back"
                  personalisation={
                    customEnabled ? { playerName, number: playerNumber } : { playerName: 'MORRISON', number: '10' }
                  }
                  className="h-12 w-10 shrink-0 sm:h-14 sm:w-12"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-400">02</p>
                  <p className="truncate font-display text-base font-bold uppercase text-[#F0ECE1] sm:text-lg">Back</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setStudioView('fabric')}
                className={`flex items-center gap-3 border bg-[#0E1B2E] p-3 text-left transition-colors ${
                  studioView === 'fabric' ? 'border-[#E65A5A]' : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <img
                  src="/images/fabric-craft-macro.jpg"
                  alt="Fabric weave close-up"
                  className="h-12 w-12 shrink-0 object-cover sm:h-14 sm:w-14"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-400">03</p>
                  <p className="truncate font-display text-base font-bold uppercase text-[#F0ECE1] sm:text-lg">Fabric</p>
                </div>
              </button>
            </div>
          </div>

          {/* RIGHT: PURCHASE CONFIGURATION & ACTIONS */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={product.isNationalTeam ? '/national-teams' : `/clubs/${product.clubSlug}`}
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A] hover:underline"
              >
                {product.club}
              </Link>
              <span className="text-zinc-600">·</span>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
                {product.season} · {product.kitType} Kit
              </span>
            </div>

            <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.94] text-[#F0ECE1] sm:text-6xl">
              {product.name}
            </h1>

            {/* Price, Rating & Stock */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <p className="font-mono text-3xl font-bold text-[#F0ECE1]">
                  {formatZAR(activePrice)}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  {product.stockNote}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5">
                <Star className="h-4 w-4 fill-[#E65A5A] text-[#E65A5A]" />
                <span className="font-mono text-xs font-semibold text-white">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-xs text-zinc-400">({product.reviewCount})</span>
              </div>
            </div>

            {/* FIT SELECTOR: Fan Version vs Player Version */}
            {product.playerVersionDelta > 0 && (
              <div className="mt-6">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
                  FIT
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: 'Fan Version' as KitVersion,
                        subtitle: 'Stadium everyday fit',
                        delta: 0,
                      },
                      {
                        id: 'Player Version' as KitVersion,
                        subtitle: 'Match jacquard slim cut',
                        delta: product.playerVersionDelta,
                      },
                    ]
                  ).map((opt) => {
                    const active = version === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVersion(opt.id)}
                        className={`rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? 'border-[#E65A5A] bg-[#E65A5A]/10'
                            : 'border-white/10 bg-[#0E1B2E] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xl font-bold uppercase text-[#F0ECE1]">
                            {opt.id}
                          </span>
                          {opt.delta > 0 && (
                            <span className="font-mono text-[11px] text-[#E65A5A]">
                              +{formatZAR(opt.delta)}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-zinc-400">{opt.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SIZE SELECTOR + SIZE GUIDE TRIGGER */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
                  SIZE
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E65A5A] underline underline-offset-4 hover:text-[#F06E6E]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Not sure about your size?
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`h-12 rounded-xl font-mono text-sm font-semibold transition-all ${
                      size === sz
                        ? 'bg-[#E65A5A] text-[#08111E]'
                        : 'border border-white/12 bg-[#0E1B2E] text-zinc-200 hover:border-white/35'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* OPTIONAL PERSONALISATION */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0E1B2E] p-4">
              <label className="flex cursor-pointer items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#E65A5A]" />
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F0ECE1]">
                      Optional Personalisation
                    </p>
                    <p className="text-xs text-zinc-400">
                      Official match print on back (+{formatZAR(PERSONALISATION_FEE)})
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={customEnabled}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setCustomEnabled(checked);
                    if (checked) {
                      if (!playerName && !playerNumber) {
                        setPlayerName('MORRISON');
                        setPlayerNumber('10');
                      }
                      setStudioView('back');
                    } else {
                      setStudioView('front');
                    }
                  }}
                  className="h-5 w-5 accent-[#E65A5A]"
                />
              </label>

              {customEnabled && (
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4">
                  <div className="col-span-2">
                    <label
                      htmlFor="custom-player-name"
                      className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400"
                    >
                      Player Name
                    </label>
                    <input
                      id="custom-player-name"
                      type="text"
                      value={playerName}
                      onChange={(e) => handleCustomInput(e.target.value, playerNumber)}
                      placeholder="MORRISON"
                      maxLength={14}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#08111E] px-3 font-display text-xl font-bold uppercase tracking-wider text-white placeholder:text-zinc-600 focus:border-[#E65A5A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-player-number"
                      className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400"
                    >
                      Number
                    </label>
                    <input
                      id="custom-player-number"
                      type="text"
                      inputMode="numeric"
                      value={playerNumber}
                      onChange={(e) => handleCustomInput(playerName, e.target.value)}
                      placeholder="10"
                      maxLength={2}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#08111E] px-3 text-center font-display text-2xl font-black text-white placeholder:text-zinc-600 focus:border-[#E65A5A] focus:outline-none"
                    />
                  </div>
                  <p className="col-span-3 font-mono text-[10px] uppercase tracking-wider text-[#E65A5A]">
                    Previewing live on back of jersey above
                  </p>
                </div>
              )}
            </div>

            {/* PRIMARY CTA BUTTONS */}
            <div className="mt-6 space-y-3">
              <MagneticButton
                onClick={() => handleAddToBag(false)}
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-[#E65A5A] font-display text-2xl font-black uppercase tracking-[0.12em] text-[#08111E] shadow-[0_0_32px_rgba(230,90,90,0.2)] transition-colors hover:bg-[#F06E6E]"
              >
                <ShoppingBag className="h-5 w-5" />
                ADD TO BAG · {formatZAR(activePrice)}
              </MagneticButton>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAddToBag(true)}
                  className="h-12 rounded-xl bg-[#F0ECE1] font-display text-lg font-extrabold uppercase tracking-[0.12em] text-[#08111E] transition-colors hover:bg-white"
                >
                  BUY NOW
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl border font-display text-lg font-bold uppercase tracking-[0.1em] transition-colors ${
                    wishlisted
                      ? 'border-[#E65A5A]/60 bg-[#E65A5A]/10 text-[#E65A5A]'
                      : 'border-white/15 bg-white/[0.03] text-[#F0ECE1] hover:border-white/35'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#E65A5A]' : ''}`} />
                  {wishlisted ? 'WISHLISTED' : 'ADD TO WISHLIST'}
                </button>
              </div>
            </div>

            {/* Trust Micro-Badges */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#E65A5A]" />
                <span>Verified Authentic Kit</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#E65A5A]" />
                <span>Free SA Delivery &gt; R2 000</span>
              </div>
            </div>

            {/* Accordion Info */}
            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {accordionItems.map((sec) => {
                const isOpen = openAccordion === sec.id;
                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(sec.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-4 text-left"
                    >
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F0ECE1]">
                        {sec.title}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-zinc-400 transition-transform ${
                          isOpen ? 'rotate-180 text-[#E65A5A]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && <div className="pb-5">{sec.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* YOU MAY ALSO LIKE */}
        <section className="mt-24 border-t border-white/[0.08] pt-14">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            Curated Pairings
          </p>
          <h2 className="mt-2 font-display text-5xl font-black uppercase text-[#F0ECE1]">
            YOU MAY ALSO LIKE
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} variant={item.isRetro ? 'vault' : 'standard'} />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Add to Bag Bar */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#08111E]/95 px-4 pt-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold uppercase text-white">
              {product.name}
            </p>
            <p className="font-mono text-xs text-[#E65A5A]">
              {formatZAR(activePrice)} · Size {size}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAddToBag(false)}
            className="shrink-0 rounded-lg bg-[#E65A5A] px-5 py-3 font-display text-lg font-black uppercase tracking-wider text-[#08111E]"
          >
            ADD TO BAG
          </button>
        </div>
      </div>
    </div>
  );
}
