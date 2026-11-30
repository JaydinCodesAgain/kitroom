import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { FEATURED_DROPS, getProductById, JERSEY_PRODUCTS } from '../data/products';
import { LEAGUES } from '../data/leagues';
import { CLUBS } from '../data/clubs';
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

  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => {
    if (typeof window === 'undefined') return 'complete';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'complete';
    const seen = sessionStorage.getItem('kitlocker_pitch_intro_seen');
    return seen ? 'complete' : 'ready';
  });

  const handlePhaseChange = (next: IntroPhase) => {
    setIntroPhase(next);
    if (next === 'complete') {
      try {
        sessionStorage.setItem('kitlocker_pitch_intro_seen', '1');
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

  const jerseyY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const jerseyScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 75]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  const activeLeagueClubs = CLUBS.filter((c) => c.leagueSlug === selectedLeague);
  const saProducts = JERSEY_PRODUCTS.filter((p) => p.clubSlug === 'south-africa');
  const vaultHighlights = JERSEY_PRODUCTS.filter((p) => p.isRetro).slice(0, 4);

  const isRevealed = introPhase === 'boom' || introPhase === 'complete';

  return (
    <div className="bg-[#08111E]">
      {/* 10-Second Stadium Walkout Film */}
      <StadiumIntro
        phase={introPhase}
        onPhaseChange={handlePhaseChange}
        clubColor={heroProduct.clubColor}
        kitImageUrl={heroProduct.imageUrl}
        kitName={heroProduct.name}
        clubName={heroProduct.club}
      />

      {/* ======================== 1. HERO SECTION (MOBILE-FIRST EDITORIAL) ======================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-16 lg:pt-20"
      >
        {/* Clean Atmospheric Stadium Tunnel Backdrop (zero color blobs, zero panels) */}
        <motion.div
          style={{ y: bgY }}
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          <img
            src="/images/stadium-tunnel.jpg"
            alt=""
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08111E]/70 via-[#08111E]/40 to-[#08111E]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08111E]/85 via-transparent to-[#08111E]/40" />
        </motion.div>

        {/* Main Hero Stage */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-4 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
          {/* Left Editorial Copy */}
          <motion.div
            style={{ opacity: copyOpacity }}
            className="order-2 flex flex-col items-start lg:order-1 lg:col-span-5"
          >
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.4 }}
              className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#E65A5A]"
            >
              2026/27 Matchday Archive
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 font-display text-[3.6rem] font-black uppercase leading-[0.86] tracking-[-0.02em] text-[#F0ECE1] sm:mt-4 sm:text-[6rem] xl:text-[7.6rem]"
            >
              WEAR THE
              <span className="block text-[#E65A5A]">GAME.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              className="mt-4 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base"
            >
              The shirts. The colours. The moments you’ll never forget.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="mt-6 grid w-full grid-cols-2 gap-3 sm:mt-8 sm:flex sm:w-auto sm:items-center"
            >
              <MagneticButton
                onClick={() => navigate('/shop?filter=new')}
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#E65A5A] px-5 font-display text-lg font-black uppercase tracking-[0.1em] text-[#08111E] transition-colors hover:bg-[#F06E6E] sm:h-13 sm:px-8 sm:text-xl"
              >
                SHOP NEW DROPS
                <ArrowRight className="h-4 w-4 shrink-0" />
              </MagneticButton>

              <MagneticButton
                onClick={() => navigate('/clubs')}
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/20 bg-transparent px-5 font-display text-lg font-bold uppercase tracking-[0.1em] text-[#F0ECE1] transition-colors hover:border-white hover:bg-white/[0.04] sm:h-13 sm:px-8 sm:text-xl"
              >
                EXPLORE CLUBS
              </MagneticButton>
            </motion.div>
          </motion.div>

          {/* Right/Top Pure Official Jersey — zero 3D bloat, zero panels, floating cleanly in stadium air */}
          <motion.div
            style={{ y: jerseyY, scale: jerseyScale }}
            className="relative order-1 flex h-[300px] w-full flex-col items-center justify-center sm:h-[430px] lg:order-2 lg:col-span-7 lg:h-[540px]"
          >
            <motion.img
              key={heroProduct.id}
              src={heroProduct.imageUrl}
              alt={`${heroProduct.name} (${heroProduct.season})`}
              fetchPriority="high"
              decoding="async"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={
                isRevealed
                  ? { opacity: 1, y: [0, -7, 0], scale: 1 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              transition={{
                opacity: { duration: 0.35 },
                scale: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="h-[265px] w-auto select-none object-contain drop-shadow-[0_32px_48px_rgba(3,8,16,0.9)] sm:h-[395px] lg:h-[475px]"
            />
          </motion.div>
        </div>

        {/* Clean Architectural Bottom Index Strip (replaces floating pills!) */}
        <div className="relative z-10 border-t border-white/[0.08] bg-[#08111E]/70 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <div className="no-scrollbar flex flex-1 items-center gap-5 overflow-x-auto sm:gap-7">
              {HERO_SHOWCASE_IDS.map((id, idx) => {
                const item = getProductById(id);
                if (!item) return null;
                const active = idx === heroIndex;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`relative shrink-0 py-4 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      active ? 'text-[#F0ECE1]' : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    <span className="mr-1.5 text-[10px] text-zinc-600">0{idx + 1}</span>
                    {item.club}
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E65A5A]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-5">
              <Link
                to={`/product/${heroProduct.id}`}
                className="inline-flex items-center gap-1 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#E65A5A] hover:underline"
              >
                Inspect <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={replayIntro}
                className="hidden items-center gap-1.5 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400 transition-colors hover:text-white md:inline-flex"
              >
                <Play className="h-3 w-3 fill-current" />
                Walkout Film
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================== 2. JUST DROPPED (8 FLAGSHIP CLUBS) ======================== */}
      <section className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E65A5A]">
              Season 2026/27 · Official Club Releases
            </p>
            <h2 className="mt-2 font-display text-5xl font-black uppercase leading-none tracking-tight text-[#F0ECE1] sm:text-7xl">
              JUST DROPPED
            </h2>
          </div>
          <Link
            to="/shop?filter=new"
            className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-[#E65A5A]"
          >
            View All New Drops
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Asymmetric Editorial Top Pair */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5">
          {FEATURED_DROPS.slice(0, 2).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <ProductCard product={product} variant="editorial" />
            </motion.div>
          ))}
        </div>

        {/* Remaining 6 Flagship Drops */}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-5 lg:grid-cols-3">
          {FEATURED_DROPS.slice(2, 8).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.36, delay: (idx % 3) * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ======================== 3. CHOOSE YOUR CLUB ======================== */}
      <section className="border-y border-white/[0.07] bg-[#0D192B] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-0 lg:flex-row lg:items-end">
            <div className="pb-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E65A5A]">
                Club Directory
              </p>
              <h2 className="mt-2 font-display text-5xl font-black uppercase leading-none text-[#F0ECE1] sm:text-7xl">
                CHOOSE YOUR CLUB
              </h2>
            </div>

            {/* Clean Architectural Underline League Tabs */}
            <div
              className="no-scrollbar flex flex-nowrap gap-6 overflow-x-auto"
              role="tablist"
              aria-label="Football Leagues"
            >
              {LEAGUES.map((league) => {
                const active = league.slug === selectedLeague;
                return (
                  <button
                    key={league.slug}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setSelectedLeague(league.slug)}
                    className={`relative shrink-0 pb-4 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                      active ? 'text-[#F0ECE1]' : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    {league.name}
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E65A5A]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeLeagueClubs.map((club) => (
              <Link
                key={club.slug}
                to={`/clubs/${club.slug}`}
                className="group relative flex flex-col justify-between border border-white/[0.08] bg-[#101F35] p-6 transition-colors duration-200 hover:border-white/25"
              >
                {/* Sharp 2px club colour top hairline */}
                <div
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ backgroundColor: club.primaryColor }}
                />

                <div className="flex items-center justify-between">
                  <ClubCrest
                    monogram={club.crestMonogram}
                    primaryColor={club.primaryColor}
                    secondaryColor={club.secondaryColor}
                    accentColor={club.accentColor}
                    shape={club.crestShape}
                    crestUrl={club.crestUrl}
                    size={56}
                  />
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#E65A5A]" />
                </div>

                <div className="mt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                    {club.city}, {club.country} · Est. {club.founded}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-black uppercase tracking-wide text-[#F0ECE1] group-hover:text-[#E65A5A]">
                    {club.name}
                  </h3>
                  <p className="mt-0.5 text-sm text-zinc-400">{club.nickname}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <Link
              to="/clubs"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 hover:text-[#E65A5A]"
            >
              All Leagues & Clubs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ======================== 4. SOUTH AFRICA & NATIONAL TEAMS SPOTLIGHT ======================== */}
      <section className="relative py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden border border-white/10">
                <img
                  src="/images/south-africa-editorial.jpg"
                  alt="South Africa heritage match jersey inside a nocturnal stadium locker room"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08111E] via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FFB612]">
                    Mzansi Flagship
                  </p>
                  <p className="mt-1 font-display text-3xl font-black uppercase text-[#F0ECE1]">
                    SOUTH AFRICA · BAFANA BAFANA
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FFB612]">
                National Teams · Wear Your Flag
              </p>
              <h2 className="mt-2 font-display text-5xl font-black uppercase leading-[0.92] text-[#F0ECE1] sm:text-6xl">
                GREEN. GOLD.
                <span className="block text-[#00A86B]">UNMISTAKABLE.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
                From Soweto floodlights to global tournament stages — explore our dedicated South
                African national collection alongside Brazil, Argentina, Portugal, France, Japan, and
                more.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/national-teams"
                  className="inline-flex h-12 items-center gap-2 bg-[#FFB612] px-6 font-display text-lg font-black uppercase tracking-wider text-[#08111E] transition-colors hover:bg-[#ffc642]"
                >
                  Explore National Teams
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/product/rsa-home-26"
                  className="inline-flex h-12 items-center gap-2 border border-[#007A4D] bg-transparent px-6 font-display text-lg font-bold uppercase tracking-wider text-[#F0ECE1] transition-colors hover:bg-[#007A4D]/25"
                >
                  Shop South Africa Home
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 md:grid-cols-3">
            {saProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ======================== 5. THE VAULT (RETRO ARCHIVE) ======================== */}
      <section className="border-y border-[#D6A566]/18 bg-[#0C0A08] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#D6A566]">
                Archive 1980 — 2019
              </p>
              <h2 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F5EFE6] sm:text-8xl">
                THE VAULT
              </h2>
              <p className="mt-3 font-editorial text-2xl italic text-[#E2C8A5] sm:text-3xl">
                Some shirts are bigger than the game.
              </p>
              <div className="mt-6 flex flex-wrap gap-5 border-t border-[#D6A566]/20 pt-4">
                {(['1980s', '1990s', '2000s', '2010s'] as const).map((decade) => (
                  <Link
                    key={decade}
                    to={`/retro?decade=${decade}`}
                    className="font-mono text-xs uppercase tracking-[0.2em] text-[#F0D3A8] transition-colors hover:text-[#D6A566]"
                  >
                    {decade} →
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden border border-[#D6A566]/25">
                <img
                  src="/images/retro-vault-editorial.jpg"
                  alt="Archival vintage football shirts hanging in warm tungsten vault lighting"
                  loading="lazy"
                  className="aspect-[16/8] w-full object-cover sepia-[0.15]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0C0A08]/65 via-transparent to-transparent" />
                <Link
                  to="/retro"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-[#D6A566] px-5 py-2.5 font-display text-lg font-extrabold uppercase tracking-wider text-[#0C0A08] transition-colors hover:bg-[#e7bd84]"
                >
                  Enter The Vault <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
            {vaultHighlights.map((product) => (
              <ProductCard key={product.id} product={product} variant="vault" />
            ))}
          </div>
        </div>
      </section>

      {/* ======================== 6. CRAFTSMANSHIP & FIT ======================== */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid overflow-hidden border border-white/[0.08] bg-[#0E1B2E] lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src="/images/fabric-craft-macro.jpg"
              alt="Macro view of authentic player-issue football jersey engineered jacquard knit"
              loading="lazy"
              className="h-full min-h-[240px] w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-12 lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#E65A5A]">
              Player Issue vs Stadium Cut
            </p>
            <h2 className="mt-2 font-display text-4xl font-black uppercase leading-[0.94] text-[#F0ECE1] sm:text-6xl">
              ENGINEERED DOWN TO THE STITCH.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Every shirt in KIT LOCKER is inspected for weave density, crest fidelity, and true
              match-day cut. Choose Fan Version for everyday terrace wear or Player Version for
              featherweight engineered jacquard knit — plus custom back-of-shirt printing.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex h-12 items-center gap-2 border border-white/18 px-6 font-display text-lg font-bold uppercase tracking-wider text-[#F0ECE1] transition-colors hover:border-[#E65A5A] hover:text-[#E65A5A]"
              >
                Fit & Size Guide
              </button>
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2 bg-[#F0ECE1] px-6 font-display text-lg font-extrabold uppercase tracking-wider text-[#08111E] transition-colors hover:bg-[#E65A5A]"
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
