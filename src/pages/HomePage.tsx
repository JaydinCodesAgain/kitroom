import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, Play, Sparkles } from 'lucide-react';
import { FEATURED_DROPS, getProductById, JERSEY_PRODUCTS } from '../data/products';
import { LEAGUES } from '../data/leagues';
import { CLUBS } from '../data/clubs';
import { Jersey3DViewer } from '../components/3d/Jersey3DViewer';
import { ProductCard } from '../components/product/ProductCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { ClubCrest } from '../components/ui/ClubCrest';
import { IntroPhase, StadiumIntro } from '../components/hero/StadiumIntro';
import { useStore } from '../context/StoreContext';

const HERO_SHOWCASE_IDS = ['rm-home-26', 'mufc-home-26', 'rsa-home-26', 'lfc-home-26', 'acm-home-26'];

export default function HomePage() {
  const navigate = useNavigate();
  const { setSizeGuideOpen } = useStore();
  const heroRef = useRef<HTMLElement>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedLeague, setSelectedLeague] = useState(LEAGUES[0].slug);

  // Show the 1-click "ENTER THE PITCH" cinema gate on first visit so full stereo stadium sound unlocks cleanly
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => {
    if (typeof window === 'undefined') return 'complete';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'complete';
    const seen = sessionStorage.getItem('kitroom_pitch_intro_seen');
    return seen ? 'complete' : 'ready';
  });

  const handlePhaseChange = (next: IntroPhase) => {
    setIntroPhase(next);
    if (next === 'complete') {
      try {
        sessionStorage.setItem('kitroom_pitch_intro_seen', '1');
      } catch {
        /* ignore */
      }
    }
  };

  const replayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIntroPhase('tunnel');
  };

  const heroProduct = getProductById(HERO_SHOWCASE_IDS[heroIndex]) ?? FEATURED_DROPS[0];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Cinematic hero scroll transition: jersey lifts & subtly scales upward
  const jerseyY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const jerseyScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const activeLeagueClubs = CLUBS.filter((c) => c.leagueSlug === selectedLeague);
  const saProducts = JERSEY_PRODUCTS.filter((p) => p.clubSlug === 'south-africa');
  const vaultHighlights = JERSEY_PRODUCTS.filter((p) => p.isRetro).slice(0, 4);

  const isRevealed = introPhase === 'boom' || introPhase === 'complete';
  const floodlightPower =
    introPhase === 'ready' || introPhase === 'tunnel' || introPhase === 'pitch'
      ? 0.1
      : introPhase === 'floodlights'
        ? 0.65
        : introPhase === 'lock'
          ? 0.85
          : 1.05;
  const revealScale = isRevealed ? 1 : 0.78;

  return (
    <div className="bg-[#08090B]">
      {/* 10-Second Pitch Tunnel Walk -> Floodlights Ignition -> BOOM Kit Reveal */}
      <StadiumIntro
        phase={introPhase}
        onPhaseChange={handlePhaseChange}
        clubColor={heroProduct.clubColor}
        kitImageUrl={heroProduct.imageUrl}
        kitName={heroProduct.name}
        clubName={heroProduct.club}
      />

      {/* ======================== 1. HERO SECTION ======================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-20"
      >
        {/* Atmospheric Stadium Tunnel Backdrop + Live Floodlight Beams */}
        <motion.div
          style={{ y: bgY }}
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <img
            src="/images/stadium-tunnel.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="stadium-floodlight absolute inset-0" />
          {/* Persistent subtle diagonal floodlight shafts */}
          <div
            className="absolute -left-24 -top-12 h-[70vh] w-[50vw] rotate-[20deg] opacity-40"
            style={{
              background:
                'conic-gradient(from 122deg at 10% 8%, transparent 0deg, rgba(235,245,255,0.22) 15deg, transparent 42deg)',
            }}
          />
          <div
            className="absolute -right-24 -top-12 h-[70vh] w-[50vw] -rotate-[20deg] opacity-40"
            style={{
              background:
                'conic-gradient(from 200deg at 90% 8%, transparent 0deg, rgba(235,245,255,0.22) 15deg, transparent 42deg)',
            }}
          />
          <div
            className="absolute inset-0 transition-all duration-700"
            style={{
              background: `radial-gradient(circle at 58% 46%, ${heroProduct.clubColor}24 0%, rgba(8,9,11,0.56) 46%, #08090B 88%)`,
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#08090B] via-[#08090B]/85 to-transparent" />
        </motion.div>

        {/* Main Hero Stage */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-10">
          {/* Left Editorial Copy */}
          <motion.div
            style={{ opacity: copyOpacity }}
            className="order-2 flex flex-col items-start lg:order-1 lg:col-span-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF00]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-300">
                Official 2026/27 Matchday Kits
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 font-display text-[4.5rem] font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#F4F5F2] sm:text-[6.2rem] xl:text-[7.6rem]"
            >
              WEAR THE
              <span className="block text-[#C8FF00]">GAME.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-5 max-w-md text-base leading-relaxed text-zinc-300 sm:text-lg"
            >
              The shirts. The colours. The moments you’ll never forget.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton
                onClick={() => navigate('/shop?filter=new')}
                className="inline-flex h-13 items-center gap-2.5 rounded-lg bg-[#C8FF00] px-7 font-display text-xl font-black uppercase tracking-[0.1em] text-[#08090B] shadow-[0_0_40px_rgba(200,255,0,0.22)] transition-colors hover:bg-[#d7ff47]"
              >
                SHOP NEW DROPS
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => navigate('/clubs')}
                className="inline-flex h-13 items-center gap-2 rounded-lg border border-white/18 bg-white/[0.04] px-7 font-display text-xl font-bold uppercase tracking-[0.1em] text-[#F4F5F2] backdrop-blur-md transition-colors hover:border-white/45 hover:bg-white/[0.08]"
              >
                EXPLORE CLUBS
              </MagneticButton>
            </motion.div>
          </motion.div>

          {/* Center-Right Floating Sculpted 3D Realistic Jersey */}
          <motion.div
            style={{ y: jerseyY, scale: jerseyScale }}
            className="relative order-1 flex h-[400px] flex-col items-center justify-center sm:h-[500px] lg:order-2 lg:col-span-7 lg:h-[630px]"
          >
            {/* Stadium Spotlight Halo Behind Real 3D Kit */}
            <motion.div
              animate={{
                opacity: isRevealed ? 1 : 0,
                scale: isRevealed ? 1 : 0.65,
              }}
              transition={{ duration: 0.55 }}
              className="pointer-events-none absolute h-80 w-80 rounded-full blur-[90px] transition-colors duration-700"
              style={{ backgroundColor: `${heroProduct.clubColor}36` }}
            />

            <Jersey3DViewer
              design={heroProduct.design}
              imageUrl={heroProduct.imageUrl}
              accentGlow={heroProduct.clubColor}
              autoRotate={true}
              showParticles={true}
              floodlightPower={floodlightPower}
              revealScale={revealScale}
              className="h-full w-full"
              alt={`${heroProduct.name} interactive 3D sculpted jersey`}
            />

            {/* Video-Game-Menu Style Real Kit Switcher */}
            <div className="relative z-20 -mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#0B0D12]/85 px-3 py-1.5 backdrop-blur-xl">
              {HERO_SHOWCASE_IDS.map((id, idx) => {
                const item = getProductById(id);
                if (!item) return null;
                const active = idx === heroIndex;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-all ${
                      active
                        ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-black/30"
                      style={{ backgroundColor: item.clubColor }}
                    />
                    <span className="hidden sm:inline">{item.club}</span>
                    <span className="sm:hidden">{item.design.crestMonogram}</span>
                  </button>
                );
              })}
              <Link
                to={`/product/${heroProduct.id}`}
                className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-200 hover:border-[#C8FF00] hover:text-[#C8FF00]"
              >
                Inspect <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Stadium Bar with Replay Pitch Entrance */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pb-6 text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-500 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={replayIntro}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-zinc-300 transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00]"
          >
            <Play className="h-3 w-3 fill-current" />
            Replay 10s Pitch Entrance
          </button>
          <span className="hidden sm:inline">Scroll to enter the kit room ↓</span>
        </div>
      </section>

      {/* ======================== 2. JUST DROPPED (8 FLAGSHIP CLUBS) ======================== */}
      <section className="relative mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
              Season 2026/27 · Official Club Releases
            </p>
            <h2 className="mt-2 font-display text-5xl font-black uppercase leading-none tracking-tight text-[#F4F5F2] sm:text-7xl">
              JUST DROPPED
            </h2>
          </div>
          <Link
            to="/shop?filter=new"
            className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-[#C8FF00]"
          >
            View All New Drops
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Asymmetric Editorial Top Pair (Real Madrid & FC Barcelona) */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {FEATURED_DROPS.slice(0, 2).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <ProductCard product={product} variant="editorial" />
            </motion.div>
          ))}
        </div>

        {/* Remaining 6 Flagship Drops */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_DROPS.slice(2, 8).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: (idx % 3) * 0.06 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ======================== 3. CHOOSE YOUR CLUB ======================== */}
      <section className="border-y border-white/[0.07] bg-[#0B0D12] py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
                Club Explorer
              </p>
              <h2 className="mt-2 font-display text-5xl font-black uppercase leading-none text-[#F4F5F2] sm:text-7xl">
                CHOOSE YOUR CLUB
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Football Leagues">
              {LEAGUES.map((league) => {
                const active = league.slug === selectedLeague;
                return (
                  <button
                    key={league.slug}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setSelectedLeague(league.slug)}
                    className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-all ${
                      active
                        ? 'bg-[#F4F5F2] font-semibold text-[#08090B]'
                        : 'border border-white/10 text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {league.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activeLeagueClubs.map((club) => (
              <Link
                key={club.slug}
                to={`/clubs/${club.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10131A] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
              >
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-45"
                  style={{ backgroundColor: club.primaryColor }}
                />

                <div className="relative z-10 flex items-center justify-between">
                  <ClubCrest
                    monogram={club.crestMonogram}
                    primaryColor={club.primaryColor}
                    secondaryColor={club.secondaryColor}
                    accentColor={club.accentColor}
                    shape={club.crestShape}
                    crestUrl={club.crestUrl}
                    size={62}
                  />
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors group-hover:border-[#C8FF00] group-hover:text-[#C8FF00]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>

                <div className="relative z-10 mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                    {club.city}, {club.country} · Est. {club.founded}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-black uppercase tracking-wide text-[#F4F5F2] group-hover:text-[#C8FF00]">
                    {club.name}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">{club.nickname}</p>

                  <div className="mt-5 flex items-center gap-2">
                    <span
                      className="h-1.5 w-10 rounded-full"
                      style={{ backgroundColor: club.primaryColor }}
                    />
                    <span
                      className="h-1.5 w-5 rounded-full"
                      style={{ backgroundColor: club.secondaryColor }}
                    />
                    <span
                      className="h-1.5 w-3 rounded-full"
                      style={{ backgroundColor: club.accentColor }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <Link
              to="/clubs"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 hover:text-[#C8FF00]"
            >
              Explore All Leagues & Clubs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ======================== 4. SOUTH AFRICA & NATIONAL TEAMS SPOTLIGHT ======================== */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 15% 40%, rgba(0,122,77,0.34), transparent 65%), radial-gradient(ellipse 45% 45% at 85% 65%, rgba(255,182,18,0.18), transparent 65%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#FFB612]/25">
                <img
                  src="/images/south-africa-editorial.jpg"
                  alt="South Africa heritage match jersey inside a nocturnal stadium locker room"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <span className="inline-block bg-[#FFB612] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#08090B]">
                      MZANSI FLAGSHIP
                    </span>
                    <p className="mt-2 font-display text-3xl font-black uppercase text-[#F4F5F2]">
                      SOUTH AFRICA · BAFANA BAFANA
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#FFB612]">
                National Teams · Wear Your Flag
              </p>
              <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.94] text-[#F4F5F2] sm:text-6xl">
                GREEN. GOLD.
                <span className="block text-[#00A86B]">UNMISTAKABLE.</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-300">
                From Soweto floodlights to global tournament stages — discover our dedicated South
                African national collection alongside Brazil, Argentina, Portugal, France, Japan, and
                more.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/national-teams"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#FFB612] px-6 font-display text-lg font-black uppercase tracking-wider text-[#08090B] transition-colors hover:bg-[#ffc642]"
                >
                  Explore National Teams
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/product/rsa-home-26"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#007A4D] bg-[#007A4D]/15 px-6 font-display text-lg font-bold uppercase tracking-wider text-[#F4F5F2] transition-colors hover:bg-[#007A4D]/30"
                >
                  Shop South Africa Home
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {saProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ======================== 5. THE VAULT (RETRO ARCHIVE PREVIEW) ======================== */}
      <section className="relative overflow-hidden border-y border-[#D6A566]/18 bg-[#0D0B09] py-20 lg:py-28">
        <div className="vault-grain pointer-events-none absolute inset-0 opacity-[0.06]" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 50% at 75% 20%, rgba(214,165,102,0.16), transparent 65%)',
          }}
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#D6A566]">
                Archive 1980 — 2019
              </p>
              <h2 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F5EFE6] sm:text-8xl">
                THE VAULT
              </h2>
              <p className="mt-3 font-editorial text-2xl italic text-[#E2C8A5] sm:text-3xl">
                Some shirts are bigger than the game.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {(['1980s', '1990s', '2000s', '2010s'] as const).map((decade) => (
                  <Link
                    key={decade}
                    to={`/retro?decade=${decade}`}
                    className="rounded-full border border-[#D6A566]/35 bg-[#D6A566]/10 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F0D3A8] transition-colors hover:bg-[#D6A566] hover:text-[#0D0B09]"
                  >
                    {decade}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#D6A566]/25">
                <img
                  src="/images/retro-vault-editorial.jpg"
                  alt="Archival vintage football shirts hanging in warm tungsten vault lighting"
                  loading="lazy"
                  className="aspect-[16/8] w-full object-cover sepia-[0.18]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0D0B09]/70 via-transparent to-transparent" />
                <Link
                  to="/retro"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-lg bg-[#D6A566] px-5 py-2.5 font-display text-lg font-extrabold uppercase tracking-wider text-[#0D0B09] transition-colors hover:bg-[#e7bd84]"
                >
                  Enter The Vault <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {vaultHighlights.map((product) => (
              <ProductCard key={product.id} product={product} variant="vault" />
            ))}
          </div>
        </div>
      </section>

      {/* ======================== 6. CRAFTSMANSHIP & FIT ======================== */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0D1016] lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src="/images/fabric-craft-macro.jpg"
              alt="Macro view of authentic player-issue football jersey engineered jacquard knit"
              loading="lazy"
              className="h-full min-h-[280px] w-full object-cover"
            />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent via-transparent to-[#0D1016] lg:block" />
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
              <Sparkles className="h-3.5 w-3.5" />
              Player Issue vs Stadium Cut
            </p>
            <h2 className="mt-3 font-display text-4xl font-black uppercase leading-[0.96] text-[#F4F5F2] sm:text-6xl">
              ENGINEERED DOWN TO THE STITCH.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Every shirt in KITROOM is inspected for weave density, crest fidelity, and true
              match-day cut. Choose Fan Version for everyday terrace wear or Player Version for
              featherweight engineered jacquard knit—plus live back-of-shirt personalisation in our
              3D studio.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 font-display text-lg font-bold uppercase tracking-wider text-[#F4F5F2] transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00]"
              >
                <Compass className="h-4 w-4" />
                Open Fit & Size Guide
              </button>
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#F4F5F2] px-6 font-display text-lg font-extrabold uppercase tracking-wider text-[#08090B] transition-colors hover:bg-[#C8FF00]"
              >
                Shop All Kits <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
