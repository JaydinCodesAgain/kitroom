import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Eye,
  Heart,
  RotateCcw,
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
import { Jersey3DViewer } from '../components/3d/Jersey3DViewer';
import type { CameraPreset } from '../components/3d/JerseyScene';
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
  const [displayMode, setDisplayMode] = useState<'3d' | '2d'>('2d');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [studio2DView, setStudio2DView] = useState<'front' | 'back'>('front');
  const [zoom, setZoom] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<InfoTab>('details');
  const [addPulse, setAddPulse] = useState(false);

  useEffect(() => {
    setSize('L');
    setVersion('Fan Version');
    setCustomEnabled(false);
    setPlayerName('');
    setPlayerNumber('');
    setCameraPreset('hero');
    setStudio2DView('front');
    setZoom(1);
  }, [id]);

  if (!product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-24 text-center">
        <h1 className="font-display text-5xl font-black uppercase text-[#F4F5F2]">
          Jersey Not Found
        </h1>
        <Link
          to="/shop"
          className="mt-6 rounded-lg bg-[#C8FF00] px-6 py-3 font-display text-lg font-extrabold uppercase text-[#08090B]"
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
      setCameraPreset('back');
      setStudio2DView('back');
    }
  };

  const accordionItems: { id: InfoTab; title: string; content: React.ReactNode }[] = [
    {
      id: 'details',
      title: 'Description & Jersey Details',
      content: (
        <div className="space-y-3 text-sm leading-relaxed text-zinc-300">
          <p>{product.description}</p>
          <p className="font-editorial text-lg italic text-[#C8FF00]">“{product.storyNote}”</p>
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
            <strong>Click & Collect:</strong> Complimentary collection at KITROOM Rosebank or V&A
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
    <div className="min-h-screen bg-[#08090B] pt-20 pb-28 lg:pb-24">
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
          {/* LEFT: INTERACTIVE 3D / STUDIO JERSEY STAGE */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0E14]">
              {/* Dynamic Club Colour Studio Glow */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${product.clubColor}30 0%, ${product.secondaryClubColor}10 48%, transparent 75%)`,
                }}
              />

              {/* Top Stage Controls */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/12 bg-[#08090B]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-300 backdrop-blur-md">
                    {displayMode === '3d' ? 'Drag or Touch to Rotate 360°' : '2D Studio Inspection'}
                  </span>
                  {hasValidCustom && (
                    <span className="rounded-full bg-[#C8FF00] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#08090B]">
                      Live Print Preview
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#08090B]/80 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setDisplayMode('3d')}
                    className={`rounded px-3 py-1 font-mono text-[11px] uppercase ${
                      displayMode === '3d'
                        ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    3D View
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisplayMode('2d')}
                    className={`rounded px-3 py-1 font-mono text-[11px] uppercase ${
                      displayMode === '2d'
                        ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Studio Views
                  </button>
                </div>
              </div>

              {/* Main Canvas / Visual */}
              <motion.div
                animate={{ scale: addPulse ? 0.96 : 1 }}
                transition={{ duration: 0.25 }}
                className="relative z-10 flex h-[340px] items-center justify-center sm:h-[520px]"
              >
                {displayMode === '3d' ? (
                  <Jersey3DViewer
                    design={product.design}
                    imageUrl={product.imageUrl}
                    accentGlow={product.clubColor}
                    personalisation={
                      customEnabled ? { playerName, number: playerNumber } : undefined
                    }
                    interactiveOrbit={true}
                    cameraPreset={cameraPreset}
                    zoom={zoom}
                    autoRotate={cameraPreset === 'hero'}
                    className="h-full w-full"
                    alt={`${product.name} interactive 3D jersey`}
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center p-8 transition-transform duration-300"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    <JerseyArtwork
                      design={product.design}
                      imageUrl={product.imageUrl}
                      view={studio2DView}
                      personalisation={
                        customEnabled ? { playerName, number: playerNumber } : undefined
                      }
                      className="h-full max-h-[430px] w-auto"
                      alt={`${product.name} ${studio2DView} view`}
                    />
                  </div>
                )}
              </motion.div>

              {/* Bottom View Switcher & Zoom Controls */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#090B0F]/90 px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'front', label: 'Front' },
                      { id: 'back', label: 'Back' },
                      { id: 'fabric', label: 'Fabric Detail' },
                      { id: 'hero', label: '360° Spin' },
                    ] as const
                  ).map((viewBtn) => {
                    const active =
                      displayMode === '3d'
                        ? cameraPreset === viewBtn.id
                        : studio2DView === viewBtn.id;
                    return (
                      <button
                        key={viewBtn.id}
                        type="button"
                        onClick={() => {
                          if (viewBtn.id === 'fabric' || viewBtn.id === 'hero') {
                            setDisplayMode('3d');
                            setCameraPreset(viewBtn.id);
                          } else {
                            setCameraPreset(viewBtn.id);
                            setStudio2DView(viewBtn.id);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                          active
                            ? 'bg-white text-[#08090B] font-semibold'
                            : 'border border-white/10 text-zinc-300 hover:border-white/30'
                        }`}
                      >
                        {viewBtn.id === 'hero' && <RotateCcw className="h-3 w-3" />}
                        {viewBtn.id === 'fabric' && <Eye className="h-3 w-3" />}
                        {viewBtn.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-white/30"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-[11px] text-zinc-400">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-white/30"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnail Strip (Front, Back, Fabric Macro) */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setDisplayMode('2d');
                  setStudio2DView('front');
                  setCameraPreset('front');
                }}
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0D1016] p-3 text-left transition-colors hover:border-[#C8FF00]/50"
              >
                <JerseyArtwork design={product.design} imageUrl={product.imageUrl} view="front" className="h-14 w-12 shrink-0" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">View 01</p>
                  <p className="font-display text-lg font-bold uppercase text-white">Front View</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDisplayMode('2d');
                  setStudio2DView('back');
                  setCameraPreset('back');
                }}
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0D1016] p-3 text-left transition-colors hover:border-[#C8FF00]/50"
              >
                <JerseyArtwork
                  design={product.design}
                  view="back"
                  personalisation={
                    customEnabled ? { playerName, number: playerNumber } : { playerName: 'MORRISON', number: '10' }
                  }
                  className="h-14 w-12 shrink-0"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">View 02</p>
                  <p className="font-display text-lg font-bold uppercase text-white">Back Print</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDisplayMode('3d');
                  setCameraPreset('fabric');
                }}
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0D1016] p-3 text-left transition-colors hover:border-[#C8FF00]/50"
              >
                <img
                  src="/images/fabric-craft-macro.jpg"
                  alt="Fabric weave close-up"
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">View 03</p>
                  <p className="font-display text-lg font-bold uppercase text-white">Weave Zoom</p>
                </div>
              </button>
            </div>
          </div>

          {/* RIGHT: PURCHASE CONFIGURATION & ACTIONS */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={product.isNationalTeam ? '/national-teams' : `/clubs/${product.clubSlug}`}
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#C8FF00] hover:underline"
              >
                {product.club}
              </Link>
              <span className="text-zinc-600">·</span>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
                {product.season} · {product.kitType} Kit
              </span>
            </div>

            <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.94] text-[#F4F5F2] sm:text-6xl">
              {product.name}
            </h1>

            {/* Price, Rating & Stock */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <p className="font-mono text-3xl font-bold text-[#F4F5F2]">
                  {formatZAR(activePrice)}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  {product.stockNote}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5">
                <Star className="h-4 w-4 fill-[#C8FF00] text-[#C8FF00]" />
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
                            ? 'border-[#C8FF00] bg-[#C8FF00]/10'
                            : 'border-white/10 bg-[#0D1016] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xl font-bold uppercase text-[#F4F5F2]">
                            {opt.id}
                          </span>
                          {opt.delta > 0 && (
                            <span className="font-mono text-[11px] text-[#C8FF00]">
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
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8FF00] underline underline-offset-4 hover:text-[#dcff66]"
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
                        ? 'bg-[#C8FF00] text-[#08090B]'
                        : 'border border-white/12 bg-[#0D1016] text-zinc-200 hover:border-white/35'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* OPTIONAL PERSONALISATION */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#0D1016] p-4">
              <label className="flex cursor-pointer items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#C8FF00]" />
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F5F2]">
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
                      setCameraPreset('back');
                      setStudio2DView('back');
                    } else {
                      setCameraPreset('front');
                      setStudio2DView('front');
                    }
                  }}
                  className="h-5 w-5 accent-[#C8FF00]"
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
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#08090B] px-3 font-display text-xl font-bold uppercase tracking-wider text-white placeholder:text-zinc-600 focus:border-[#C8FF00] focus:outline-none"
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
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#08090B] px-3 text-center font-display text-2xl font-black text-white placeholder:text-zinc-600 focus:border-[#C8FF00] focus:outline-none"
                    />
                  </div>
                  <p className="col-span-3 font-mono text-[10px] uppercase tracking-wider text-[#C8FF00]">
                    Previewing live on back of 3D jersey above
                  </p>
                </div>
              )}
            </div>

            {/* PRIMARY CTA BUTTONS */}
            <div className="mt-6 space-y-3">
              <MagneticButton
                onClick={() => handleAddToBag(false)}
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-[#C8FF00] font-display text-2xl font-black uppercase tracking-[0.12em] text-[#08090B] shadow-[0_0_32px_rgba(200,255,0,0.2)] transition-colors hover:bg-[#d8ff4a]"
              >
                <ShoppingBag className="h-5 w-5" />
                ADD TO BAG · {formatZAR(activePrice)}
              </MagneticButton>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAddToBag(true)}
                  className="h-12 rounded-xl bg-[#F4F5F2] font-display text-lg font-extrabold uppercase tracking-[0.12em] text-[#08090B] transition-colors hover:bg-white"
                >
                  BUY NOW
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl border font-display text-lg font-bold uppercase tracking-[0.1em] transition-colors ${
                    wishlisted
                      ? 'border-[#C8FF00]/60 bg-[#C8FF00]/10 text-[#C8FF00]'
                      : 'border-white/15 bg-white/[0.03] text-[#F4F5F2] hover:border-white/35'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#C8FF00]' : ''}`} />
                  {wishlisted ? 'WISHLISTED' : 'ADD TO WISHLIST'}
                </button>
              </div>
            </div>

            {/* Trust Micro-Badges */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8FF00]" />
                <span>Verified Authentic Kit</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#C8FF00]" />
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
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F5F2]">
                        {sec.title}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-zinc-400 transition-transform ${
                          isOpen ? 'rotate-180 text-[#C8FF00]' : ''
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
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
            Curated Pairings
          </p>
          <h2 className="mt-2 font-display text-5xl font-black uppercase text-[#F4F5F2]">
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
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#08090B]/95 px-4 pt-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold uppercase text-white">
              {product.name}
            </p>
            <p className="font-mono text-xs text-[#C8FF00]">
              {formatZAR(activePrice)} · Size {size}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleAddToBag(false)}
            className="shrink-0 rounded-lg bg-[#C8FF00] px-5 py-3 font-display text-lg font-black uppercase tracking-wider text-[#08090B]"
          >
            ADD TO BAG
          </button>
        </div>
      </div>
    </div>
  );
}
